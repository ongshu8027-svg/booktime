package com.booktime.backend.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class ReviewCreateRequest {

    @NotNull(message = "카테고리를 선택해주세요.")
    private Long categoryId;

    // 비워도 됨 → Service에서 책 제목으로 채움
    @Size(max = 200, message = "리뷰 제목은 200자 이하로 입력해주세요.")
    private String reviewTitle;

    @NotBlank(message = "책 제목을 입력해주세요.")
    @Size(max = 200, message = "책 제목은 200자 이하로 입력해주세요.")
    private String bookTitle;

    @NotBlank(message = "저자를 입력해주세요.")
    @Size(max = 100, message = "저자는 100자 이하로 입력해주세요.")
    private String author;

    @NotNull(message = "별점을 선택해주세요.")
    @Min(value = 1, message = "별점은 1~5 사이여야 합니다.")
    @Max(value = 5, message = "별점은 1~5 사이여야 합니다.")
    private Integer rating;

    // 선택 입력
    @PastOrPresent(message = "읽은 날짜는 오늘 이후일 수 없습니다.")
    private LocalDate readDate;

    @NotBlank(message = "내용을 입력해주세요.")
    private String content;
}