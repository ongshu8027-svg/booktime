package com.booktime.backend.mapper;

import com.booktime.backend.dto.CommentResponse;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface CommentMapper {
    List<CommentResponse> findByReviewId(Long reviewId);

    void insert(@Param("reviewId") Long reviewId,
                @Param("memberId") Long memberId,
                @Param("content") String content);

    // 댓글을 쓴 회원 번호. 없는 댓글이면 null
    Long findWriterId(Long commentId);

    void delete(Long commentId);
}