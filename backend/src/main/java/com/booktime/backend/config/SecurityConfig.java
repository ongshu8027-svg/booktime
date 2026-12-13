package com.booktime.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // Security 기본 로그인 화면·팝업은 안 씀 (로그인 화면은 React가 만듦)
                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable())
                // CSRF는 일단 끔 (아래 설명 참고, 나중에 다시 다룰 것)
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        // 로그인 없이 열어둘 주소
                        .requestMatchers(HttpMethod.GET, "/api/categories").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/members").permitAll()
                        .requestMatchers(HttpMethod.GET,
                                "/api/members/check-login-id",
                                "/api/members/check-nickname").permitAll()
                        .requestMatchers("/error").permitAll()
                        // 나머지는 전부 로그인 필요
                        .anyRequest().authenticated()
                );
        return http.build();
    }
}