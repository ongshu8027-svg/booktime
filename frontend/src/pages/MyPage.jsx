import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import { fetchMyReviews } from '../api/reviewApi';
import Pagination from '../components/Pagination';
import ReviewCard from '../components/ReviewCard';
import { useAuthStore } from '../store/authStore';

function MyPage() {
  const user = useAuthStore((s) => s.user);
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page')) || 1;

  const [result, setResult] = useState(null); // 아직 못 받았으면 null
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    fetchMyReviews({ page })
      .then((data) => {
        if (ignore) return;
        setResult(data);
        setError('');
      })
      .catch((e) => {
        if (!ignore) setError(e.message);
      });
    return () => {
      ignore = true;
    };
  }, [page]);

  const movePage = (nextPage) => {
    setSearchParams({ page: nextPage });
    window.scrollTo(0, 0);
  };

  return (
    <Page>
      <Profile>
        <Avatar aria-hidden="true">{user.nickname[0]}</Avatar>
        <div>
          <Nickname>{user.nickname}님의 서재</Nickname>
          <Count>작성한 리뷰 {result ? result.totalElements : '-'}개</Count>
        </div>
      </Profile>

      <SectionTitle>내가 쓴 리뷰</SectionTitle>

      {error && <ErrorText role="alert">{error}</ErrorText>}
      {!error && !result && <Message>불러오는 중...</Message>}

      {!error && result && result.content.length === 0 && (
        <Message>
          아직 작성한 리뷰가 없어요.<br />
          <WriteLink to="/reviews/new">첫 리뷰 쓰러 가기</WriteLink>
        </Message>
      )}

      {!error && result && result.content.length > 0 && (
        <>
          <Grid>
            {result.content.map((review) => (
              <ReviewCard key={review.reviewId} review={review} />
            ))}
          </Grid>
          <Pagination page={page} totalPages={result.totalPages} onMove={movePage} />
        </>
      )}
    </Page>
  );
}

const Page = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  padding: 32px 24px;
`;

const Profile = styled.section`
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 26px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(49, 38, 29, 0.06);
`;

const Avatar = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 25px;
  font-weight: 700;
`;

const Nickname = styled.h1`
  font-size: 22px;
  overflow-wrap: anywhere;
`;

const Count = styled.p`
  margin: 6px 0 0;
  font-size: 14px;
  color: var(--muted);
`;

const SectionTitle = styled.h2`
  margin: 36px 0 16px;
  font-size: 22px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
`;

const Message = styled.p`
  padding: 60px 0;
  line-height: 2;
  text-align: center;
  color: var(--muted);
`;

const WriteLink = styled(Link)`
  color: var(--accent-text);
  font-weight: 700;
`;

const ErrorText = styled.p`
  color: #A8321E;
`;

export default MyPage;