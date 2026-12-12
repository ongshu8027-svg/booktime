package com.booktime.backend.domain;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class Member {
    private Long memberId;
    private String loginId;
    private String password;   // 암호화된 값
    private String nickname;
    private String email;
    private String role;
    private String status;
    private LocalDateTime createdAt;
}