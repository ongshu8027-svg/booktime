package com.booktime.backend.service;

import com.booktime.backend.domain.Review;
import com.booktime.backend.dto.ReviewCreateRequest;
import com.booktime.backend.mapper.CategoryMapper;
import com.booktime.backend.mapper.ReviewMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;
import com.booktime.backend.dto.PageResponse;
import com.booktime.backend.dto.ReviewListItem;
import com.booktime.backend.dto.ReviewDetailResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewMapper reviewMapper;
    private final CategoryMapper categoryMapper;
    private final FileStorageService fileStorageService;

    @Transactional
    public Long create(Long memberId, ReviewCreateRequest request, MultipartFile coverImage) {
        // 1) 없는 카테고리면 400 (확인 안 하면 FK 에러로 500이 됨)
        if (categoryMapper.countById(request.getCategoryId()) == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "존재하지 않는 카테고리입니다.");
        }

        // 2) 리뷰 제목을 비웠으면 책 제목으로 채우기
        String reviewTitle = StringUtils.hasText(request.getReviewTitle())
                ? request.getReviewTitle()
                : request.getBookTitle();

        // 3) 요청 DTO → DB에 넣을 Review로 옮기기
        Review review = new Review();
        review.setMemberId(memberId);
        review.setCategoryId(request.getCategoryId());
        review.setReviewTitle(reviewTitle);
        review.setCoverImage(fileStorageService.save(coverImage));
        review.setBookTitle(request.getBookTitle());
        review.setAuthor(request.getAuthor());
        review.setRating(request.getRating());
        review.setReadDate(request.getReadDate());
        review.setContent(request.getContent());

        // 4) 저장하면 DB가 만든 번호가 reviewId에 채워짐
        reviewMapper.insert(review);
        return review.getReviewId();
    }

    public PageResponse<ReviewListItem> getReviews(Long categoryId, int page, int size) {
        // 이상한 값 보정: page는 1 이상, size는 1~50
        int safePage = Math.max(page, 1);
        int safeSize = Math.min(Math.max(size, 1), 50);
        long offset = (long) (safePage - 1) * safeSize;

        List<ReviewListItem> content = reviewMapper.findPage(categoryId, offset, safeSize);
        long total = reviewMapper.countAll(categoryId);
        return new PageResponse<>(content, safePage, safeSize, total);
    }

    public ReviewDetailResponse getReview(Long reviewId, Long memberId) {
        ReviewDetailResponse review = reviewMapper.findDetail(reviewId, memberId);
        if (review == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "존재하지 않는 리뷰입니다.");
        }
        return review;
    }
}