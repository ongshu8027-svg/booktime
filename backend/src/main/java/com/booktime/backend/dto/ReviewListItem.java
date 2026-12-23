package com.booktime.backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ReviewListItem {
    private Long reviewId;
    private String reviewTitle;
    private String bookTitle;
    private String author;
    private Integer rating;
    private String coverImage;
    private String nickname;
    private String categoryName;
    private int likeCount;
    private int commentCount;
    private LocalDateTime createdAt;
}