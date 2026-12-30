package com.booktime.backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class CommentResponse {
    private Long commentId;
    private Long parentId;   // 답글이면 부모 댓글 번호, 댓글이면 null
    private Long memberId;   // 화면에서 내 댓글인지 확인할 때 사용
    private String nickname;
    private String content;
    private boolean deleted; // true면 memberId, nickname, content는 null
    private LocalDateTime createdAt;
}