package com.booktime.backend.service;

import com.booktime.backend.domain.Member;
import com.booktime.backend.dto.PasswordChangeRequest;
import com.booktime.backend.dto.ProfileUpdateRequest;
import com.booktime.backend.dto.SignupRequest;
import com.booktime.backend.dto.WithdrawRequest;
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

    // 회원 번호로 DB에서 지금 정보를 꺼냄
    public Member getMember(Long memberId) {
        Member member = memberMapper.findById(memberId);
        if (member == null || !"ACTIVE".equals(member.getStatus())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "존재하지 않는 회원입니다.");
        }
        return member;
    }

    @Transactional
    public void updateProfile(Long memberId, ProfileUpdateRequest request) {
        Member member = getMember(memberId);

        // 바꿨을 때만 중복 확인 (그대로 두면 내 것이 걸리니까)
        if (!member.getNickname().equals(request.getNickname())
                && !isNicknameAvailable(request.getNickname())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 사용 중인 닉네임입니다.");
        }
        if (!member.getEmail().equals(request.getEmail())
                && memberMapper.countByEmail(request.getEmail()) > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 사용 중인 이메일입니다.");
        }

        memberMapper.updateProfile(memberId, request.getNickname(), request.getEmail());
    }

    @Transactional
    public void changePassword(Long memberId, PasswordChangeRequest request) {
        Member member = getMember(memberId);

        // 1) 현재 비밀번호가 맞는지 확인 (로그인한 사람이 진짜 본인인지)
        if (!passwordEncoder.matches(request.getCurrentPassword(), member.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "현재 비밀번호가 올바르지 않습니다.");
        }

        // 2) 새 비밀번호는 암호화해서 저장
        memberMapper.updatePassword(memberId, passwordEncoder.encode(request.getNewPassword()));
    }

    @Transactional
    public void withdraw(Long memberId, WithdrawRequest request) {
        Member member = getMember(memberId);

        // 되돌릴 수 없는 일이라 비밀번호로 본인인지 한 번 더 확인
        if (!passwordEncoder.matches(request.getPassword(), member.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "비밀번호가 올바르지 않습니다.");
        }

        memberMapper.withdraw(memberId);
    }
}