package com.booktime.backend.controller;

import com.booktime.backend.dto.ReviewCreateRequest;
import com.booktime.backend.dto.ReviewCreateResponse;
import com.booktime.backend.security.LoginMember;
import com.booktime.backend.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.booktime.backend.dto.PageResponse;
import com.booktime.backend.dto.ReviewListItem;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<ReviewCreateResponse> create(@AuthenticationPrincipal LoginMember loginMember,
                                                       @Valid @RequestBody ReviewCreateRequest request) {
        Long reviewId = reviewService.create(loginMember.getMemberId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(new ReviewCreateResponse(reviewId));
    }

    @GetMapping
    public PageResponse<ReviewListItem> getReviews(@RequestParam(required = false) Long categoryId,
                                                   @RequestParam(defaultValue = "1") int page,
                                                   @RequestParam(defaultValue = "10") int size) {
        return reviewService.getReviews(categoryId, page, size);
    }
}