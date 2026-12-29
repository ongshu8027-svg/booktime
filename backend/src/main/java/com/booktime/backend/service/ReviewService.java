package com.booktime.backend.service;

import com.booktime.backend.domain.Review;
import com.booktime.backend.dto.PageResponse;
import com.booktime.backend.dto.ReviewCreateRequest;
import com.booktime.backend.dto.ReviewDetailResponse;
import com.booktime.backend.dto.ReviewListItem;
import com.booktime.backend.mapper.CategoryMapper;
import com.booktime.backend.mapper.ReviewMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import com.booktime.backend.dto.LikeResponse;
import org.springframework.dao.DuplicateKeyException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewMapper reviewMapper;
    private final CategoryMapper categoryMapper;
    private final FileStorageService fileStorageService;

    @Transactional
    public Long create(Long memberId, ReviewCreateRequest request, MultipartFile coverImage) {
        Review review = new Review();
        review.setMemberId(memberId);
        applyRequest(review, request);
        review.setCoverImage(fileStorageService.save(coverImage));

        reviewMapper.insert(review);
        return review.getReviewId();
    }

    // 전체 리뷰 목록
    public PageResponse<ReviewListItem> getReviews(Long categoryId, String keyword, String sort,
                                                   int page, int size) {
        return findReviews(null, categoryId, keyword, sort, page, size);
    }

    // 인기 리뷰 (좋아요 많은 순, 1~12개)
    public List<ReviewListItem> getPopularReviews(int size) {
        int safeSize = Math.min(Math.max(size, 1), 12);
        return reviewMapper.findPopular(safeSize);
    }

    // 내가 쓴 리뷰 목록
    public PageResponse<ReviewListItem> getMyReviews(Long memberId, int page, int size) {
        return findReviews(memberId, null, null, "latest", page, size);
    }

    // 내가 북마크한 리뷰 목록
    public PageResponse<ReviewListItem> getMyBookmarks(Long memberId, int page, int size) {
        int safePage = Math.max(page, 1);
        int safeSize = Math.min(Math.max(size, 1), 50);
        long offset = (long) (safePage - 1) * safeSize;

        List<ReviewListItem> content = reviewMapper.findBookmarks(memberId, offset, safeSize);
        long total = reviewMapper.countBookmarks(memberId);
        return new PageResponse<>(content, safePage, safeSize, total);
    }

    // 목록 조회 공통. memberId, categoryId, keyword가 null이면 그 조건은 빠짐
    private PageResponse<ReviewListItem> findReviews(Long memberId, Long categoryId, String keyword,
                                                     String sort, int page, int size) {
        // 이상한 값 보정: page는 1 이상, size는 1~50
        int safePage = Math.max(page, 1);
        int safeSize = Math.min(Math.max(size, 1), 50);
        long offset = (long) (safePage - 1) * safeSize;

        // 검색어가 비었거나 공백뿐이면 null로 바꿔서 검색 조건을 뺌
        String safeKeyword = StringUtils.hasText(keyword) ? keyword.trim() : null;

        List<ReviewListItem> content =
                reviewMapper.findPage(memberId, categoryId, safeKeyword, sort, offset, safeSize);
        long total = reviewMapper.countAll(memberId, categoryId, safeKeyword);
        return new PageResponse<>(content, safePage, safeSize, total);
    }

    public ReviewDetailResponse getReview(Long reviewId, Long memberId) {
        ReviewDetailResponse review = reviewMapper.findDetail(reviewId, memberId);
        if (review == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "존재하지 않는 리뷰입니다.");
        }
        return review;
    }

    @Transactional
    public void update(Long reviewId, Long memberId, ReviewCreateRequest request, MultipartFile coverImage) {
        Review review = getMyReview(reviewId, memberId);
        applyRequest(review, request);

        // 새 사진이 있을 때만 교체, 없으면 기존 사진 유지
        String oldCover = review.getCoverImage();
        String newCover = fileStorageService.save(coverImage);
        if (newCover != null) {
            review.setCoverImage(newCover);
        }

        reviewMapper.update(review);

        if (newCover != null) {
            fileStorageService.delete(oldCover);
        }
    }

    @Transactional
    public void delete(Long reviewId, Long memberId) {
        Review review = getMyReview(reviewId, memberId);
        reviewMapper.delete(reviewId);
        fileStorageService.delete(review.getCoverImage());
    }

    @Transactional
    public LikeResponse like(Long reviewId, Long memberId) {
        Review review = reviewMapper.findById(reviewId);
        if (review == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "존재하지 않는 리뷰입니다.");
        }
        if (review.getMemberId().equals(memberId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "내가 쓴 리뷰에는 좋아요를 누를 수 없습니다.");
        }
        try {
            reviewMapper.insertLike(reviewId, memberId);
        } catch (DuplicateKeyException e) {
            // 같은 사람이 같은 글에 두 번 누르면 DB의 복합 PK가 막아줌
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 좋아요를 누른 리뷰입니다.");
        }
        return new LikeResponse(true, reviewMapper.countLikes(reviewId));
    }

    @Transactional
    public LikeResponse unlike(Long reviewId, Long memberId) {
        reviewMapper.deleteLike(reviewId, memberId);
        return new LikeResponse(false, reviewMapper.countLikes(reviewId));
    }

    @Transactional
    public void bookmark(Long reviewId, Long memberId) {
        // 1) 리뷰를 찾아보고, 없으면 404
        Review review = reviewMapper.findById(reviewId);
        if (review == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "존재하지 않는 리뷰입니다.");
        }

        // 2) 저장해보고, 이미 있으면 409
        try {
            reviewMapper.insertBookmark(reviewId, memberId);
        } catch (DuplicateKeyException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 북마크한 리뷰입니다.");
        }
    }

    @Transactional
    public void unbookmark(Long reviewId, Long memberId) {
        reviewMapper.deleteBookmark(reviewId, memberId);
    }

    // 리뷰를 찾고, 내 글이 맞는지 확인
    private Review getMyReview(Long reviewId, Long memberId) {
        Review review = reviewMapper.findById(reviewId);
        if (review == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "존재하지 않는 리뷰입니다.");
        }
        if (!review.getMemberId().equals(memberId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "본인이 작성한 리뷰만 수정·삭제할 수 있습니다.");
        }
        return review;
    }

    // 요청 값을 Review에 옮기기 (작성·수정 공통)
    private void applyRequest(Review review, ReviewCreateRequest request) {
        if (categoryMapper.countById(request.getCategoryId()) == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "존재하지 않는 카테고리입니다.");
        }

        // 리뷰 제목을 비웠으면 책 제목으로 채우기
        String reviewTitle = StringUtils.hasText(request.getReviewTitle())
                ? request.getReviewTitle()
                : request.getBookTitle();

        review.setCategoryId(request.getCategoryId());
        review.setReviewTitle(reviewTitle);
        review.setBookTitle(request.getBookTitle());
        review.setAuthor(request.getAuthor());
        review.setRating(request.getRating());
        review.setReadDate(request.getReadDate());
        review.setContent(request.getContent());
    }
}