package com.booktime.backend.controller;

import com.booktime.backend.dto.CommentCreateRequest;
import com.booktime.backend.dto.CommentResponse;
import com.booktime.backend.security.LoginMember;
import com.booktime.backend.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping("/reviews/{reviewId}/comments")
    public List<CommentResponse> getComments(@PathVariable Long reviewId) {
        return commentService.getComments(reviewId);
    }

    @PostMapping("/reviews/{reviewId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public void create(@PathVariable Long reviewId,
                       @AuthenticationPrincipal LoginMember loginMember,
                       @Valid @RequestBody CommentCreateRequest request) {
        commentService.create(reviewId, loginMember.getMemberId(), request);
    }

    @DeleteMapping("/comments/{commentId}")
    public void delete(@PathVariable Long commentId,
                       @AuthenticationPrincipal LoginMember loginMember) {
        commentService.delete(commentId, loginMember.getMemberId());
    }
}