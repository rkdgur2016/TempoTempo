package com.web.tempo.auth;

import java.util.Collections;
import java.util.Map;
import java.util.UUID;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.web.tempo.domain.UserDTO;
import com.web.tempo.service.UserServiceInterface;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class CustomOAuth2UserService implements OAuth2UserService<OAuth2UserRequest, OAuth2User> {

    private final UserServiceInterface userService;
    private final PasswordEncoder passwordEncoder;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2UserService<OAuth2UserRequest, OAuth2User> delegate = new DefaultOAuth2UserService();
        OAuth2User oAuth2User = delegate.loadUser(userRequest);

        String registrationId = userRequest.getClientRegistration().getRegistrationId();
        String userNameAttributeName = userRequest.getClientRegistration().getProviderDetails()
                .getUserInfoEndpoint().getUserNameAttributeName();

        Map<String, Object> attributes = oAuth2User.getAttributes();
        log.info("OAuth2 User Attributes: {}", attributes);

        OAuthAttributes extractAttributes = OAuthAttributes.of(registrationId, userNameAttributeName, attributes);

        UserDTO user = saveOrUpdate(extractAttributes);

        return new DefaultOAuth2User(
                Collections.singleton(new SimpleGrantedAuthority("ROLE_USER")),
                attributes,
                extractAttributes.getNameAttributeKey());
    }

    private UserDTO saveOrUpdate(OAuthAttributes attributes) {
        try {
            int exists = userService.duplicateCheck(attributes.getEmail());

            UserDTO user = new UserDTO();
            user.setUserId(attributes.getEmail());
            user.setName(attributes.getName());

            if (exists == 0) {
                // New User
                user.setPassword(passwordEncoder.encode("OAUTH_SOCIAL_LOGIN_" + UUID.randomUUID().toString())); // Dummy
                                                                                                                // password
                userService.doRegister(user);
                log.info("New Social User Registered: {}", user.getUserId());
            } else {
                // Existing User - We could update info here if needed
                log.info("Existing Social User Logged In: {}", user.getUserId());
            }
            return user;
        } catch (Exception e) {
            log.error("Error saving social user", e);
            throw new RuntimeException("Social login failed", e);
        }
    }
}
