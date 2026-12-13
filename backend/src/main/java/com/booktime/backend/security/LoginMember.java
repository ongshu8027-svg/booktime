package com.booktime.backend.security;

import com.booktime.backend.domain.Member;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@Getter
public class LoginMember implements UserDetails {

    private final Long memberId;
    private final String loginId;
    private final String password;
    private final String nickname;
    private final String role;
    private final String status;

    public LoginMember(Member member) {
        this.memberId = member.getMemberId();
        this.loginId = member.getLoginId();
        this.password = member.getPassword();
        this.nickname = member.getNickname();
        this.role = member.getRole();
        this.status = member.getStatus();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role));
    }

    @Override
    public String getUsername() {
        return loginId;
    }

    // 탈퇴한 회원(WITHDRAWN)은 로그인 불가
    @Override
    public boolean isEnabled() {
        return "ACTIVE".equals(status);
    }
}