package com.booktime.backend.mapper;

import com.booktime.backend.domain.Member;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface MemberMapper {
    int countByLoginId(String loginId);
    int countByNickname(String nickname);
    int countByEmail(String email);
    void insert(Member member);
    Member findByLoginId(String loginId);
    Member findById(Long memberId);
    void updateProfile(@Param("memberId") Long memberId,
                       @Param("nickname") String nickname,
                       @Param("email") String email);
    void updatePassword(@Param("memberId") Long memberId,
                        @Param("password") String password);
    void withdraw(Long memberId);
}