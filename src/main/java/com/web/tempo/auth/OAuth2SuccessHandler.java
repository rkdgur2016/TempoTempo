package com.web.tempo.auth;

import java.io.IOException;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@Component
@Slf4j
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        Map<String, Object> attributes = oAuth2User.getAttributes();

        String email = null;

        // Extract email based on provider structure (simplified)
        // Usually CustomOAuth2UserService normalizes this, but here we access raw
        // attributes or Principal
        // Since we mapped it in CustomOAuth2UserService, we assume we can get it or
        // just pass "success".
        // A robust way:
        if (attributes.containsKey("email")) {
            email = (String) attributes.get("email");
        } else if (attributes.containsKey("kakao_account")) {
            Map<String, Object> kakaoAccount = (Map<String, Object>) attributes.get("kakao_account");
            email = (String) kakaoAccount.get("email");
        }

        log.info("OAuth2 Login Success. Redirecting to frontend. Email: {}", email);

        // Frontend URL (Vite default port)
        String targetUrl = "http://localhost:5173/";

        if (email != null) {
            targetUrl += "?email=" + URLEncoder.encode(email, StandardCharsets.UTF_8);
        }

        response.sendRedirect(targetUrl);
    }
}
