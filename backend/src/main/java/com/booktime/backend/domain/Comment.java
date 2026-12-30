package com.booktime.backend.domain;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Comment {
    private Long commentId;
    private Long reviewId;
    private Long memberId;
    private Long parentId;     // 답글이면 부모 댓글 번호, 댓글이면 null
    private boolean deleted;
}