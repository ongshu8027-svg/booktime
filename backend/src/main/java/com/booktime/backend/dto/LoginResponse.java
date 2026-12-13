package com.booktime.backend.dto;

import com.booktime.backend.security.LoginMember;
import lombok.Getter;

@Getter
public class LoginResponse {
    private final Long memberId;
    private final String nickname;
    private final String role;

    public LoginResponse(LoginMember m) {
        this.memberId = m.getMemberId();
        this.nickname = m.getNickname();
        this.role = m.getRole();
    }
}