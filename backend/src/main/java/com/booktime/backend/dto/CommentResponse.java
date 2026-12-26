package com.booktime.backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class CommentResponse {
    private Long commentId;
    private Long memberId;   // 화면에서 내 댓글인지 확인할 때 사용
    private String nickname;
    private String content;
    private LocalDateTime createdAt;
}