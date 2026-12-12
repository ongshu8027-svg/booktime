package com.booktime.backend.service;

import com.booktime.backend.domain.Member;
import com.booktime.backend.dto.SignupRequest;
import com.booktime.backend.mapper.MemberMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberMapper memberMapper;
    private final PasswordEncoder passwordEncoder;

    public boolean isLoginIdAvailable(String loginId) {
        return memberMapper.countByLoginId(loginId) == 0;
    }

    public boolean isNicknameAvailable(String nickname) {
        return memberMapper.countByNickname(nickname) == 0;
    }

    @Transactional
    public Long signup(SignupRequest request) {
        // 1) 중복 확인 → 이미 있으면 409 Conflict
        if (!isLoginIdAvailable(request.getLoginId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 사용 중인 아이디입니다.");
        }
        if (!isNicknameAvailable(request.getNickname())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 사용 중인 닉네임입니다.");
        }
        if (memberMapper.countByEmail(request.getEmail()) > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 사용 중인 이메일입니다.");
        }

        // 2) 요청 DTO → DB용 객체로 옮기면서 비밀번호 암호화
        Member member = new Member();
        member.setLoginId(request.getLoginId());
        member.setPassword(passwordEncoder.encode(request.getPassword()));
        member.setNickname(request.getNickname());
        member.setEmail(request.getEmail());

        // 3) 저장 → useGeneratedKeys 덕분에 memberId가 채워짐
        memberMapper.insert(member);
        return member.getMemberId();
    }
}