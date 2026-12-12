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

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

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
}