package com.booktime.backend.mapper;

import com.booktime.backend.domain.Review;
import com.booktime.backend.dto.ReviewListItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import com.booktime.backend.dto.ReviewDetailResponse;

import java.util.List;

@Mapper
public interface ReviewMapper {
    void insert(Review review);

    List<ReviewListItem> findPage(@Param("memberId") Long memberId,
                                  @Param("categoryId") Long categoryId,
                                  @Param("keyword") String keyword,
                                  @Param("sort") String sort,
                                  @Param("offset") long offset,
                                  @Param("size") int size);

    long countAll(@Param("memberId") Long memberId,
                  @Param("categoryId") Long categoryId,
                  @Param("keyword") String keyword);
    ReviewDetailResponse findDetail(@Param("reviewId") Long reviewId,
                                    @Param("memberId") Long memberId);
    Review findById(Long reviewId);
    void update(Review review);
    void delete(Long reviewId);
    void insertLike(@Param("reviewId") Long reviewId, @Param("memberId") Long memberId);
    void deleteLike(@Param("reviewId") Long reviewId, @Param("memberId") Long memberId);
    int countLikes(Long reviewId);

    List<ReviewListItem> findPopular(int size);
    void insertBookmark(@Param("reviewId") Long reviewId, @Param("memberId") Long memberId);
    void deleteBookmark(@Param("reviewId") Long reviewId, @Param("memberId") Long memberId);

    List<ReviewListItem> findBookmarks(@Param("memberId") Long memberId,
                                       @Param("offset") long offset,
                                       @Param("size") int size);
    long countBookmarks(Long memberId);
}