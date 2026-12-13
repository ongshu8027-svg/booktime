package com.booktime.backend.mapper;

import com.booktime.backend.domain.Member;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface MemberMapper {
    int countByLoginId(String loginId);
    int countByNickname(String nickname);
    int countByEmail(String email);
    void insert(Member member);
    Member findByLoginId(String loginId);
}