package com.booktime.backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class ReviewDetailResponse {
    private Long reviewId;
    private String reviewTitle;
    private String bookTitle;
    private String author;
    private Integer rating;
    private LocalDate readDate;
    private String content;
    private String coverImage;
    private CategoryInfo category;
    private WriterInfo writer;
    private int likeCount;
    private boolean liked;        // 내가 좋아요 했는지
    private boolean bookmarked;   // 내가 북마크 했는지
    private Long prevReviewId;    // 없으면 null
    private Long nextReviewId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Getter
    @Setter
    public static class CategoryInfo {
        private Long categoryId;
        private String name;
        private String parentName;
    }

    @Getter
    @Setter
    public static class WriterInfo {
        private Long memberId;
        private String nickname;
    }
}