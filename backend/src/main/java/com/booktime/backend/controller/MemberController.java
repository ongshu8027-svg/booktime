package com.booktime.backend.controller;

import com.booktime.backend.dto.AvailabilityResponse;
import com.booktime.backend.dto.SignupRequest;
import com.booktime.backend.dto.SignupResponse;
import com.booktime.backend.service.MemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.booktime.backend.dto.PageResponse;
import com.booktime.backend.dto.ReviewListItem;
import com.booktime.backend.security.LoginMember;
import com.booktime.backend.service.ReviewService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.booktime.backend.domain.Member;
import com.booktime.backend.dto.AvailabilityResponse;
import com.booktime.backend.dto.ProfileResponse;
import com.booktime.backend.dto.PasswordChangeRequest;
import com.booktime.backend.dto.ProfileUpdateRequest;
import com.booktime.backend.dto.WithdrawRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.core.context.SecurityContextHolder;

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;
    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<SignupResponse> signup(@Valid @RequestBody SignupRequest request) {
        Long memberId = memberService.signup(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(new SignupResponse(memberId));
    }

    @GetMapping("/check-login-id")
    public AvailabilityResponse checkLoginId(@RequestParam String loginId) {
        return new AvailabilityResponse(memberService.isLoginIdAvailable(loginId));
    }

    @GetMapping("/check-nickname")
    public AvailabilityResponse checkNickname(@RequestParam String nickname) {
        return new AvailabilityResponse(memberService.isNicknameAvailable(nickname));
    }

    @GetMapping("/me/reviews")
    public PageResponse<ReviewListItem> getMyReviews(@AuthenticationPrincipal LoginMember loginMember,
                                                     @RequestParam(defaultValue = "1") int page,
                                                     @RequestParam(defaultValue = "12") int size) {
        return reviewService.getMyReviews(loginMember.getMemberId(), page, size);
    }

    @GetMapping("/me/bookmarks")
    public PageResponse<ReviewListItem> getMyBookmarks(@AuthenticationPrincipal LoginMember loginMember,
                                                       @RequestParam(defaultValue = "1") int page,
                                                       @RequestParam(defaultValue = "12") int size) {
        return reviewService.getMyBookmarks(loginMember.getMemberId(), page, size);
    }

    @GetMapping("/me")
    public ProfileResponse getMyProfile(@AuthenticationPrincipal LoginMember loginMember) {
        Member member = memberService.getMember(loginMember.getMemberId());
        return new ProfileResponse(member.getLoginId(), member.getNickname(), member.getEmail());
    }

    @PatchMapping("/me")
    public void updateMyProfile(@AuthenticationPrincipal LoginMember loginMember,
                                @Valid @RequestBody ProfileUpdateRequest request) {
        memberService.updateProfile(loginMember.getMemberId(), request);
    }

    @PatchMapping("/me/password")
    public void changePassword(@AuthenticationPrincipal LoginMember loginMember,
                               @Valid @RequestBody PasswordChangeRequest request) {
        memberService.changePassword(loginMember.getMemberId(), request);
    }

    @DeleteMapping("/me")
    public void withdraw(@AuthenticationPrincipal LoginMember loginMember,
                         @Valid @RequestBody WithdrawRequest request,
                         HttpSession session) {
        memberService.withdraw(loginMember.getMemberId(), request);

        // 세션을 끊어야 탈퇴한 뒤에 계속 글을 쓰지 못함
        session.invalidate();
        SecurityContextHolder.clearContext();
    }
}