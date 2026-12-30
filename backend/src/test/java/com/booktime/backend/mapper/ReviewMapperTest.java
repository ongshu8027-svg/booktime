package com.booktime.backend.mapper;

import com.booktime.backend.domain.Member;
import com.booktime.backend.domain.Review;
import com.booktime.backend.dto.ReviewListItem;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Transactional // 테스트가 끝나면 넣은 데이터를 전부 되돌림
class ReviewMapperTest {

    @Autowired
    private ReviewMapper reviewMapper;
    @Autowired
    private MemberMapper memberMapper;
    @Autowired
    private CategoryMapper categoryMapper;

    @Test
    @DisplayName("에세이를 고르면 에세이 리뷰만 나온다")
    void findPageByCategory() {
        // 준비: 회원 한 명이 에세이 글과 역사 글을 하나씩 씀
        Long memberId = saveMember("junitwriter");
        saveReview(memberId, "에세이");
        saveReview(memberId, "역사");

        // 실행: 에세이만 조회
        List<ReviewListItem> result =
                reviewMapper.findPage(null, categoryId("에세이"), null, "latest", 0, 50);

        // 확인: 결과가 전부 에세이인지
        assertThat(result)
                .extracting(ReviewListItem::getCategoryName)
                .containsOnly("에세이");
    }

    @Test
    @DisplayName("내가 쓴 리뷰에는 내 글만 나온다")
    void findPageByMember() {
        // 준비: 나와 다른 사람이 글을 하나씩 씀
        Long me = saveMember("junitme");
        Long other = saveMember("junitother");
        saveReview(me, "에세이");
        saveReview(other, "에세이");

        // 실행: 내 글만 조회
        List<ReviewListItem> result =
                reviewMapper.findPage(me, null, null, "latest", 0, 50);

        // 확인: 작성자가 전부 나인지
        assertThat(result)
                .extracting(ReviewListItem::getNickname)
                .containsOnly("junitme");
    }

    // --- 아래는 테스트용 데이터를 만드는 도우미 ---

    private Long saveMember(String name) {
        Member member = new Member();
        member.setLoginId(name);
        member.setPassword("not-a-real-password");
        member.setNickname(name);
        member.setEmail(name + "@example.com");
        memberMapper.insert(member);
        return member.getMemberId();
    }

    private void saveReview(Long memberId, String categoryName) {
        Review review = new Review();
        review.setMemberId(memberId);
        review.setCategoryId(categoryId(categoryName));
        review.setReviewTitle("테스트 리뷰");
        review.setBookTitle("테스트 책");
        review.setAuthor("테스트 저자");
        review.setRating(5);
        review.setContent("테스트 내용");
        reviewMapper.insert(review);
    }

    // 카테고리 이름으로 번호 찾기
    private Long categoryId(String name) {
        return categoryMapper.findAll().stream()
                .filter(c -> c.getName().equals(name))
                .findFirst()
                .orElseThrow()
                .getCategoryId();
    }
}