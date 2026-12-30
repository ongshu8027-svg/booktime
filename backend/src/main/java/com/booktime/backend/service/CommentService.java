package com.booktime.backend.service;

import com.booktime.backend.domain.Comment;
import com.booktime.backend.dto.CommentCreateRequest;
import com.booktime.backend.dto.CommentResponse;
import com.booktime.backend.mapper.CommentMapper;
import com.booktime.backend.mapper.ReviewMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentMapper commentMapper;
    private final ReviewMapper reviewMapper;

    public List<CommentResponse> getComments(Long reviewId) {
        checkReviewExists(reviewId);
        return commentMapper.findByReviewId(reviewId);
    }

    @Transactional
    public void create(Long reviewId, Long memberId, CommentCreateRequest request) {
        checkReviewExists(reviewId);
        if (request.getParentId() != null) {
            checkParent(reviewId, request.getParentId());
        }
        commentMapper.insert(reviewId, memberId, request.getParentId(), request.getContent());
    }

    @Transactional
    public void delete(Long commentId, Long memberId) {
        Comment comment = commentMapper.findById(commentId);
        if (comment == null || comment.isDeleted()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "존재하지 않는 댓글입니다.");
        }
        if (!comment.getMemberId().equals(memberId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "본인이 작성한 댓글만 삭제할 수 있습니다.");
        }

        // 답글이 달려 있으면 자리를 남기고, 없으면 진짜 지움
        if (commentMapper.countReplies(commentId) > 0) {
            commentMapper.softDelete(commentId);
            return;
        }
        commentMapper.delete(commentId);
        removeEmptyParent(comment.getParentId());
    }

    // 답글을 달 수 있는 댓글인지 확인
    private void checkParent(Long reviewId, Long parentId) {
        Comment parent = commentMapper.findById(parentId);
        if (parent == null || parent.isDeleted() || !parent.getReviewId().equals(reviewId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "답글을 달 댓글이 없습니다.");
        }
        if (parent.getParentId() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "답글에는 답글을 달 수 없습니다.");
        }
    }

    // 마지막 답글까지 지워졌으면 "삭제된 댓글입니다" 자리도 정리
    private void removeEmptyParent(Long parentId) {
        if (parentId == null) {
            return;
        }
        Comment parent = commentMapper.findById(parentId);
        if (parent.isDeleted() && commentMapper.countReplies(parentId) == 0) {
            commentMapper.delete(parentId);
        }
    }

    private void checkReviewExists(Long reviewId) {
        if (reviewMapper.findById(reviewId) == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "존재하지 않는 리뷰입니다.");
        }
    }
}