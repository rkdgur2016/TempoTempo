package com.web.tempo.config;

import lombok.RequiredArgsConstructor;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityCustomizer;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

        @Bean
        public WebSecurityCustomizer webSecurityCustomizer() {
                return (web) -> web.ignoring()
                                .requestMatchers("/favicon.ico", "/index.html", "/static/**", "/assets/**", "/*.png",
                                                "/manifest.json", "/css/**", "/js/**", "/error", "/static/assets/**");
        }

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
                http
                                .csrf(csrf -> csrf.disable()) // 테스트를 위해 CSRF 비활성화
                                .authorizeHttpRequests(auth -> auth
                                                // 1. 정적 리소스 및 공통 경로 명시적 허용
                                                .requestMatchers("/", "/index.html", "/static/**", "/assets/**",
                                                                "/css/**", "/js/**", "/*.png", "/*.ico")
                                                .permitAll()
                                                // 2. 공통 API 및 OAuth2 관련 경로 허용
                                                .requestMatchers("/api/user/login", "/api/user/register",
                                                                "/api/user/duplicationCheck", "/api/user/updateBioData",
                                                                "/api/workout/**", "/api/stats/**", "/api/admin/exercise/list", "/api/admin/exercise/save",
                                                                "/login/**")
                                                .permitAll()
                                                .anyRequest().authenticated())
                                .formLogin(form -> form.disable()) // 기본 로그인 폼 비활성화
                                .httpBasic(basic -> basic.disable());

                return http.build();
        }
}
