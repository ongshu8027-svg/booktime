import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { deleteReview, fetchReview } from '../api/reviewApi';
import BookCover from '../components/BookCover';
import StarRating from '../components/StarRating';
import { useAuthStore } from '../store/authStore';
import LikeButton from '../components/LikeButton';
import BookmarkButton from '../components/BookmarkButton';
import CommentList from '../components/CommentList';

function ReviewDetailPage() {
  const { reviewId } = useParams(); // 주소 /reviews/2 에서 2를 꺼냄
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/'; // 어느 목록에서 왔는지. 주소로 바로 들어왔으면 홈
  const user = useAuthStore((s) => s.user);

  const [review, setReview] = useState(null);
  const [error, setError] = useState('');             // 리뷰를 못 불러왔을 때
  const [deleteError, setDeleteError] = useState(''); // 삭제에 실패했을 때

  // 글 번호가 바뀔 때마다(이전글/다음글) 다시 불러오기
  useEffect(() => {
    let ignore = false;
    fetchReview(reviewId)
      .then((data) => {
        if (ignore) return;
        setReview(data);
        setError('');
        setDeleteError('');
        window.scrollTo(0, 0);
      })
      .catch((e) => {
        if (!ignore) setError(e.message);
      });
    return () => {
      ignore = true;
    };
  }, [reviewId]);

  const handleDelete = async () => {
    if (!window.confirm('이 리뷰를 삭제할까요? 삭제하면 되돌릴 수 없습니다.')) return;
    try {
      await deleteReview(reviewId);
      navigate(from, { replace: true });
    } catch (e) {
      setDeleteError(e.message);
    }
  };

  if (error) {
    return (
      <Page>
        <Message role="alert">{error}</Message>
        <Center><BackLink to={from}>← 목록으로</BackLink></Center>
      </Page>
    );
  }
  if (!review) {
    return <Page><Message>불러오는 중...</Message></Page>;
  }

  // 로그인한 사람이 이 글의 작성자인지
  const isMine = user?.memberId === review.writer.memberId;
  const { category } = review;

  return (
    <Page>
      <BackLink to={from}>← 목록으로</BackLink>

      <Layout>
        <aside>
          <BookCover src={review.coverImage} title={review.bookTitle} height={340} />
          <BookTitle>{review.bookTitle}</BookTitle>
          <Muted>{review.author}</Muted>
        </aside>

        <Panel>
          <Category>
            {category.parentName ? `${category.parentName} > ${category.name}` : category.name}
          </Category>
          <Title>{review.reviewTitle}</Title>
          <StarRating rating={review.rating} />
          <Info>
            <span>{review.writer.nickname}</span>
            <span>작성일 {review.createdAt.slice(0, 10)}</span>
            {review.readDate && <span>읽은 날짜 {review.readDate}</span>}
            {review.updatedAt && <span>수정됨</span>}
          </Info>

          <Content>{review.content}</Content>

          <Bottom>
            {isMine ? (
              <Muted>♥ 좋아요 {review.likeCount}개</Muted>
            ) : (
              <Buttons>
                <LikeButton
                  key={`like-${review.reviewId}`}
                  reviewId={review.reviewId}
                  initialLiked={review.liked}
                  initialCount={review.likeCount}
                />
                <BookmarkButton
                  key={`bookmark-${review.reviewId}`}
                  reviewId={review.reviewId}
                  initialBookmarked={review.bookmarked}
                />
              </Buttons>
            )}
            {isMine && (
              <Buttons>
                <EditLink to={`/reviews/${reviewId}/edit`}>수정</EditLink>
                <DeleteButton type="button" onClick={handleDelete}>삭제</DeleteButton>
              </Buttons>
            )}
          </Bottom>
          {deleteError && <ErrorText role="alert">{deleteError}</ErrorText>}
        </Panel>
      </Layout>

      <CommentList key={review.reviewId} reviewId={review.reviewId} />

      <Pager aria-label="이전글 다음글">
        {review.prevReviewId
          ? <PagerLink to={`/reviews/${review.prevReviewId}`} state={{ from }}>← 이전글</PagerLink>
          : <span />}
        {review.nextReviewId
          && <PagerLink to={`/reviews/${review.nextReviewId}`} state={{ from }}>다음글 →</PagerLink>}
      </Pager>
    </Page>
  );
}

const Page = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  padding: 32px 24px;
`;

const BackLink = styled(Link)`
  display: inline-block;
  margin-bottom: 20px;
  color: var(--muted);
  font-size: 14px;
  text-decoration: none;
  &:hover { color: var(--accent-text); }
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  align-items: start;
  gap: 28px;
  @media (max-width: 800px) { grid-template-columns: minmax(0, 1fr); }
`;

const BookTitle = styled.div`
  margin: 14px 0 4px;
  font-weight: 700;
  overflow-wrap: anywhere;
`;

const Muted = styled.span`
  font-size: 13px;
  color: var(--muted);
`;

const Panel = styled.article`
  padding: 28px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(49, 38, 29, 0.06);
`;

const Category = styled.span`
  display: inline-block;
  padding: 4px 9px;
  border-radius: 20px;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 12px;
  font-weight: 700;
`;

const Title = styled.h1`
  margin: 14px 0 8px;
  font-size: 28px;
  line-height: 1.4;
  overflow-wrap: anywhere;
`;

const Info = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin-top: 10px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
  color: var(--muted);
`;

/* pre-wrap: 글을 쓸 때 친 줄바꿈을 그대로 보여줌 */
const Content = styled.p`
  min-height: 160px;
  margin: 22px 0;
  line-height: 1.9;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const Bottom = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
`;

const Buttons = styled.div`
  display: flex;
  gap: 8px;
`;

const EditLink = styled(Link)`
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 16px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
  font-size: 14px;
  text-decoration: none;
  &:hover { border-color: var(--accent); }
`;

const DeleteButton = styled.button`
  height: 40px;
  padding: 0 16px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: #A8321E;
  font-size: 14px;
  &:hover { background: #FBEDE8; }
`;

const Pager = styled.nav`
  display: flex;
  justify-content: space-between;
  margin-top: 24px;
`;

const PagerLink = styled(Link)`
  padding: 10px 16px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
  font-size: 14px;
  text-decoration: none;
  &:hover { border-color: var(--accent); }
`;

const Message = styled.p`
  padding: 60px 0 20px;
  text-align: center;
  color: var(--muted);
`;

const Center = styled.div`
  text-align: center;
`;

const ErrorText = styled.p`
  margin: 12px 0 0;
  text-align: right;
  font-size: 13px;
  color: #A8321E;
`;

export default ReviewDetailPage;