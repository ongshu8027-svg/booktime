package com.booktime.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LikeResponse {
    private boolean liked;   // 지금 내가 좋아요를 누른 상태인지
    private int likeCount;   // 바뀐 뒤의 전체 개수
}