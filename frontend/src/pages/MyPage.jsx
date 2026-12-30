import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import { fetchMyBookmarks, fetchMyReviews } from '../api/reviewApi';
import Pagination from '../components/Pagination';
import PasswordForm from '../components/PasswordForm';
import ProfileForm from '../components/ProfileForm';
import ReviewCard from '../components/ReviewCard';
import WithdrawSection from '../components/WithdrawSection';
import { useAuthStore } from '../store/authStore';

function MyPage() {
    const user = useAuthStore((s) => s.user);
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Number(searchParams.get('page')) || 1;
    const tab = ['bookmarks', 'profile'].includes(searchParams.get('tab')) ? searchParams.get('tab') : 'reviews';
    const isBookmarks = tab === 'bookmarks';
    const isProfile = tab === 'profile';

    const [loaded, setLoaded] = useState(null); // 받은 목록과, 그게 어느 탭의 것인지
    const [error, setError] = useState('');

    // 탭을 막 바꿨을 때 이전 탭의 목록이 잠깐 보이지 않게, 지금 탭의 것만 사용
    const result = loaded?.tab === tab ? loaded.data : null;

    useEffect(() => {
        if (tab === 'profile') return undefined; // 목록이 필요 없는 탭
        let ignore = false;
        const fetchList = tab === 'bookmarks' ? fetchMyBookmarks : fetchMyReviews;
        fetchList({ page })
            .then((data) => {
                if (ignore) return;
                setLoaded({ tab, data });
                setError('');
            })
            .catch((e) => {
                if (!ignore) setError(e.message);
            });
        return () => {
            ignore = true;
        };
    }, [tab, page]);

    const movePage = (nextPage) => {
        setSearchParams(isBookmarks ? { tab, page: nextPage } : { page: nextPage });
        window.scrollTo(0, 0);
    };

    return (
        <Page>
            <Profile>
                <Avatar aria-hidden="true">{user.nickname[0]}</Avatar>
                <div>
                    <Nickname>{user.nickname}님의 서재</Nickname>
                    {!isProfile && (
                        <Count>
                            {isBookmarks ? '북마크한 리뷰' : '작성한 리뷰'} {result ? result.totalElements : '-'}개
                        </Count>
                    )}
                </div>
            </Profile>

            <Tabs aria-label="마이페이지 메뉴">
                <Tab to="/me" $active={tab === 'reviews'} aria-current={tab === 'reviews' ? 'page' : undefined}>내가 쓴 리뷰</Tab>
                <Tab to="/me?tab=bookmarks" $active={isBookmarks} aria-current={isBookmarks ? 'page' : undefined}>북마크</Tab>
                <Tab to="/me?tab=profile" $active={isProfile} aria-current={isProfile ? 'page' : undefined}>내 정보</Tab>
            </Tabs>

            {isProfile && (
                <>
                    <ProfileGrid>
                        <ProfileForm />
                        <PasswordForm />
                    </ProfileGrid>
                    <WithdrawSection />
                </>
            )}

            {!isProfile && error && <ErrorText role="alert">{error}</ErrorText>}
            {!isProfile && !error && !result && <Message>불러오는 중...</Message>}

            {!error && result && result.content.length === 0 && (
                isBookmarks ? (
                    <Message>
                        아직 북마크한 리뷰가 없어요.<br />
                        <WriteLink to="/">리뷰 둘러보러 가기</WriteLink>
                    </Message>
                ) : (
                    <Message>
                        아직 작성한 리뷰가 없어요.<br />
                        <WriteLink to="/reviews/new">첫 리뷰 쓰러 가기</WriteLink>
                    </Message>
                )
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

const Tabs = styled.nav`
  display: flex;
  gap: 8px;
  margin: 32px 0 20px;
  border-bottom: 1px solid var(--line);
`;

const Tab = styled(Link)`
  margin-bottom: -1px; /* 아래 회색 선과 겹치게 */
  padding: 12px 14px;
  border-bottom: 2px solid ${(p) => (p.$active ? 'var(--accent)' : 'transparent')};
  color: ${(p) => (p.$active ? 'var(--accent-text)' : 'var(--muted)')};
  font-size: 16px;
  font-weight: ${(p) => (p.$active ? 700 : 400)};
  text-decoration: none;
`;

/* 넓으면 두 칸, 좁으면 한 칸 */
const ProfileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  align-items: start;
  gap: 20px;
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