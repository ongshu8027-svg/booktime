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
import com.booktime.backend.dto.ReviewDetailResponse;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import com.booktime.backend.dto.LikeResponse;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ReviewCreateResponse> create(
            @AuthenticationPrincipal LoginMember loginMember,
            @Valid @RequestPart("review") ReviewCreateRequest request,
            @RequestPart(value = "coverImage", required = false) MultipartFile coverImage) {
        Long reviewId = reviewService.create(loginMember.getMemberId(), request, coverImage);
        return ResponseEntity.status(HttpStatus.CREATED).body(new ReviewCreateResponse(reviewId));
    }

    @GetMapping
    public PageResponse<ReviewListItem> getReviews(@RequestParam(required = false) Long categoryId,
                                                   @RequestParam(required = false) String keyword,
                                                   @RequestParam(defaultValue = "latest") String sort,
                                                   @RequestParam(defaultValue = "1") int page,
                                                   @RequestParam(defaultValue = "10") int size) {
        return reviewService.getReviews(categoryId, keyword, sort, page, size);
    }

    @GetMapping("/popular")
    public List<ReviewListItem> getPopularReviews(@RequestParam(defaultValue = "4") int size) {
        return reviewService.getPopularReviews(size);
    }

    @GetMapping("/{reviewId}")
    public ReviewDetailResponse getReview(@PathVariable Long reviewId,
                                          @AuthenticationPrincipal LoginMember loginMember) {
        // 비로그인이면 loginMember가 null
        Long memberId = (loginMember == null) ? null : loginMember.getMemberId();
        return reviewService.getReview(reviewId, memberId);
    }

    @PutMapping(value = "/{reviewId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public void update(@PathVariable Long reviewId,
                       @AuthenticationPrincipal LoginMember loginMember,
                       @Valid @RequestPart("review") ReviewCreateRequest request,
                       @RequestPart(value = "coverImage", required = false) MultipartFile coverImage) {
        reviewService.update(reviewId, loginMember.getMemberId(), request, coverImage);
    }

    @DeleteMapping("/{reviewId}")
    public void delete(@PathVariable Long reviewId,
                       @AuthenticationPrincipal LoginMember loginMember) {
        reviewService.delete(reviewId, loginMember.getMemberId());
    }

    @PostMapping("/{reviewId}/likes")
    public LikeResponse like(@PathVariable Long reviewId,
                             @AuthenticationPrincipal LoginMember loginMember) {
        return reviewService.like(reviewId, loginMember.getMemberId());
    }

    @DeleteMapping("/{reviewId}/likes")
    public LikeResponse unlike(@PathVariable Long reviewId,
                               @AuthenticationPrincipal LoginMember loginMember) {
        return reviewService.unlike(reviewId, loginMember.getMemberId());
    }

    @PostMapping("/{reviewId}/bookmarks")
    public void bookmark(@PathVariable Long reviewId,
                         @AuthenticationPrincipal LoginMember loginMember) {
        reviewService.bookmark(reviewId, loginMember.getMemberId());
    }

    @DeleteMapping("/{reviewId}/bookmarks")
    public void unbookmark(@PathVariable Long reviewId,
                           @AuthenticationPrincipal LoginMember loginMember) {
        reviewService.unbookmark(reviewId, loginMember.getMemberId());
    }
}