package com.booktime.backend.domain;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class Review {
    private Long reviewId;
    private Long memberId;
    private Long categoryId;
    private String reviewTitle;
    private String bookTitle;
    private String author;
    private Integer rating;
    private LocalDate readDate;        // 날짜만
    private String content;            // DB에서는 CLOB
    private String coverImage;         // 이미지 경로 (4단계에서 사용)
    private LocalDateTime createdAt;   // 날짜 + 시간
    private LocalDateTime updatedAt;
}