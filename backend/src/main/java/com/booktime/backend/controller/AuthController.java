package com.booktime.backend.controller;

import com.booktime.backend.domain.Member;
import com.booktime.backend.dto.LoginRequest;
import com.booktime.backend.dto.LoginResponse;
import com.booktime.backend.security.LoginMember;
import com.booktime.backend.service.MemberService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final MemberService memberService;
    private final SecurityContextRepository securityContextRepository =
            new HttpSessionSecurityContextRepository();

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest req,
                               HttpServletRequest request,
                               HttpServletResponse response) {
        Authentication auth;
        try {
            auth = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(req.getLoginId(), req.getPassword()));
        } catch (AuthenticationException e) {
            // 아이디가 없든, 비번이 틀리든, 탈퇴 회원이든 같은 메시지 (보안)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "아이디 또는 비밀번호가 올바르지 않습니다.");
        }

        // 로그인 전 세션이 있었다면 세션 ID를 새로 바꿈 (세션 고정 공격 방지)
        HttpSession oldSession = request.getSession(false);
        if (oldSession != null) {
            request.changeSessionId();
        }

        // 로그인 정보를 세션에 저장
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);

        return new LoginResponse((LoginMember) auth.getPrincipal());
    }

    @GetMapping("/me")
    public LoginResponse me(@AuthenticationPrincipal LoginMember loginMember) {
        // 세션에 저장된 정보는 로그인한 순간의 것이라, DB에서 지금 정보를 다시 꺼냄
        Member member = memberService.getMember(loginMember.getMemberId());
        return new LoginResponse(new LoginMember(member));
    }
}