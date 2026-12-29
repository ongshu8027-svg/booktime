package com.booktime.backend.dto;

// 내 정보 화면에 보여줄 값 (비밀번호는 넣지 않음)
public record ProfileResponse(String loginId, String nickname, String email) {
}