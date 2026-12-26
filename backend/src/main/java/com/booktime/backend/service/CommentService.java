package com.booktime.backend.service;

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
        commentMapper.insert(reviewId, memberId, request.getContent());
    }

    @Transactional
    public void delete(Long commentId, Long memberId) {
        Long writerId = commentMapper.findWriterId(commentId);
        if (writerId == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "존재하지 않는 댓글입니다.");
        }
        if (!writerId.equals(memberId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "본인이 작성한 댓글만 삭제할 수 있습니다.");
        }
        commentMapper.delete(commentId);
    }

    private void checkReviewExists(Long reviewId) {
        if (reviewMapper.findById(reviewId) == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "존재하지 않는 리뷰입니다.");
        }
    }
}