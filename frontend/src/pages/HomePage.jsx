import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import { fetchCategories } from '../api/categoryApi';
import { fetchPopularReviews, fetchReviews } from '../api/reviewApi';
import CategoryChips from '../components/CategoryChips';
import ReviewCard from '../components/ReviewCard';

function HomePage() {
  // 고른 카테고리와 페이지는 주소(?categoryId=1&page=2)에 저장
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryId = Number(searchParams.get('categoryId')) || null;
  const page = Number(searchParams.get('page')) || 1;
  const keyword = searchParams.get('keyword') ?? '';
  const sort = searchParams.get('sort') === 'rating' ? 'rating' : 'latest';

  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState(null); // 목록 응답 전체 (아직 못 받았으면 null)
  const [popular, setPopular] = useState([]); // 인기 리뷰
  const [error, setError] = useState('');

  // 카테고리는 처음 한 번만
  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((e) => setError(e.message));
  }, []);

  // 인기 리뷰도 처음 한 번만. 못 불러와도 최신 리뷰는 보여야 해서 에러는 띄우지 않음
  useEffect(() => {
    fetchPopularReviews()
      .then(setPopular)
      .catch(() => setPopular([]));
  }, []);

  // 카테고리나 페이지가 바뀔 때마다 목록 다시 불러오기
  useEffect(() => {
    let ignore = false;
    fetchReviews({ categoryId, keyword, sort, page })
      .then((data) => {
        if (ignore) return;
        setResult(data);
        setError('');
      })
      .catch((e) => {
        if (!ignore) setError(e.message);
      });
    return () => {
      ignore = true; // 그사이 다른 칩을 눌렀으면 늦게 온 옛날 응답은 버림
    };
  }, [categoryId, keyword, sort, page]);

  // 지금 조건에서 바뀐 것만 덮어써서 주소에 저장. page를 안 넘기면 1페이지부터
  const updateParams = (changes) => {
    const next = { categoryId, keyword, sort, page: 1, ...changes };
    const params = {};
    if (next.categoryId) params.categoryId = next.categoryId;
    if (next.keyword) params.keyword = next.keyword;
    if (next.sort === 'rating') params.sort = next.sort; // 최신순은 기본값이라 생략
    if (next.page > 1) params.page = next.page;
    setSearchParams(params);
  };

  const movePage = (nextPage) => {
    updateParams({ page: nextPage });
    window.scrollTo(0, 0);
  };

  // 인기 리뷰는 홈 첫 화면에서만 (카테고리를 고르거나 검색하거나 2페이지로 가면 숨김)
  const showPopular = !categoryId && !keyword && page === 1 && popular.length > 0; !categoryId && page === 1 && popular.length > 0;

  return (
    <Page>
      {!keyword && (
        <Hero>
          <div>
            <Eyebrow>READ · REVIEW · RECORD</Eyebrow>
            <HeroTitle>읽은 책을 기록하고,<br />생각을 나누는 시간</HeroTitle>
            <HeroText>나만의 독서 기록을 BookTime에 차곡차곡 쌓아보세요.</HeroText>
          </div>
          <HeroMark aria-hidden="true">BT.</HeroMark>
        </Hero>
      )}

      <SectionTitle>책 둘러보기</SectionTitle>
      <CategoryChips
        categories={categories}
        selectedId={categoryId}
        onSelect={(id) => updateParams({ categoryId: id })}
      />

      {showPopular && (
        <>
          <SectionTitle>인기 리뷰</SectionTitle>
          <Grid>
            {popular.map((review) => (
              <ReviewCard key={review.reviewId} review={review} />
            ))}
          </Grid>
        </>
      )}

      <ListHeader>
        <SectionTitle>{keyword ? `'${keyword}' 검색 결과` : '전체 리뷰'}</SectionTitle>
        <SortButtons>
          <SortButton
            type="button"
            $active={sort === 'latest'}
            aria-pressed={sort === 'latest'}
            onClick={() => updateParams({ sort: 'latest' })}
          >
            최신순
          </SortButton>
          <SortButton
            type="button"
            $active={sort === 'rating'}
            aria-pressed={sort === 'rating'}
            onClick={() => updateParams({ sort: 'rating' })}
          >
            별점순
          </SortButton>
        </SortButtons>
      </ListHeader>

      {error && <ErrorText role="alert">{error}</ErrorText>}
      {!error && !result && <Message>불러오는 중...</Message>}
      {!error && result && result.content.length === 0 && (
        <Message>{keyword ? '검색 결과가 없어요.' : '아직 등록된 리뷰가 없어요.'}</Message>
      )}

      {!error && result && result.content.length > 0 && (
        <Grid>
          {result.content.map((review) => (
            <ReviewCard key={review.reviewId} review={review} />
          ))}
        </Grid>
      )}

      {!error && result && result.totalPages > 1 && (
        <Pagination>
          <PageButton type="button" disabled={page <= 1} onClick={() => movePage(page - 1)}>
            이전
          </PageButton>
          <span>{page} / {result.totalPages}</span>
          <PageButton type="button" disabled={page >= result.totalPages} onClick={() => movePage(page + 1)}>
            다음
          </PageButton>
        </Pagination>
      )}
    </Page>
  );
}

const Page = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  padding: 32px 24px;
`;

const Hero = styled.section`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32px 38px;
  border-radius: 20px;
  background: #F5EDE6;
`;

const Eyebrow = styled.div`
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1.2px;
  color: var(--accent-text);
`;

const HeroTitle = styled.h1`
  margin: 10px 0;
  font-size: 29px;
  line-height: 1.35;
`;

const HeroText = styled.p`
  margin: 0;
  color: var(--muted);
`;

const HeroMark = styled.div`
  font-size: 64px;
  font-weight: 700;
  letter-spacing: -4px;
  color: #D9A48B;
  @media (max-width: 600px) { display: none; }
`;

const SectionTitle = styled.h2`
  margin: 36px 0 16px;
  font-size: 22px;
`;


const ListHeader = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
`;

const SortButtons = styled.div`
  display: flex;
  flex-shrink: 0;
  gap: 4px;
  margin-bottom: 16px;
`;

const SortButton = styled.button`
  padding: 6px 10px;
  border: none;
  background: none;
  color: ${(p) => (p.$active ? 'var(--accent-text)' : 'var(--muted)')};
  font-size: 14px;
  font-weight: ${(p) => (p.$active ? 700 : 400)};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
`;

const Message = styled.p`
  padding: 60px 0;
  text-align: center;
  color: var(--muted);
`;

const ErrorText = styled.p`
  color: #A8321E;
`;

const Pagination = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 32px;
  font-size: 14px;
`;

const PageButton = styled.button`
  height: 38px;
  padding: 0 16px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
  &:disabled { opacity: 0.4; cursor: default; }
`;

export default HomePage;