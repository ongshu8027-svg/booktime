package com.booktime.backend.security;

import com.booktime.backend.domain.Member;
import com.booktime.backend.mapper.MemberMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LoginMemberDetailsService implements UserDetailsService {

    private final MemberMapper memberMapper;

    @Override
    public UserDetails loadUserByUsername(String loginId) {
        Member member = memberMapper.findByLoginId(loginId);
        if (member == null) {
            throw new UsernameNotFoundException(loginId);
        }
        return new LoginMember(member);
    }
}