package com.booktime.backend.mapper;

import com.booktime.backend.domain.Comment;
import com.booktime.backend.dto.CommentResponse;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface CommentMapper {
    List<CommentResponse> findByReviewId(Long reviewId);

    // 댓글 한 개. 없으면 null
    Comment findById(Long commentId);

    // 이 댓글에 달린 답글 개수
    int countReplies(Long commentId);

    void insert(@Param("reviewId") Long reviewId,
                @Param("memberId") Long memberId,
                @Param("parentId") Long parentId,
                @Param("content") String content);

    // 하드 딜리트: 줄을 진짜 지움
    void delete(Long commentId);

    // 소프트 딜리트: 줄은 두고 삭제 표시만
    void softDelete(Long commentId);
}