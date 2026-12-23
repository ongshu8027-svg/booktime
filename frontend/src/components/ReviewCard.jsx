import { Link } from 'react-router-dom';
import styled from 'styled-components';
import BookCover from './BookCover';
import StarRating from './StarRating';

function ReviewCard({ review }) {
  return (
    <Card to={`/reviews/${review.reviewId}`}>
      <BookCover src={review.coverImage} title={review.bookTitle} />
      <Body>
        <Category>{review.categoryName}</Category>
        <Title>{review.reviewTitle}</Title>
        <Book>{review.bookTitle} · {review.author}</Book>
        <StarRating rating={review.rating} />
        <Meta>
          <span>{review.nickname}</span>
          <span>{review.createdAt.slice(0, 10)}</span>
        </Meta>
        <Meta>
          <span>좋아요 {review.likeCount}개</span>
          <span>댓글 {review.commentCount}개</span>
        </Meta>
      </Body>
    </Card>
  );
}

const Card = styled(Link)`
  display: flex;
  flex-direction: column;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
  overflow: hidden;
  color: var(--text);
  text-decoration: none;
  &:hover { border-color: var(--accent); }
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
`;

const Category = styled.span`
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-text);
`;

const Title = styled.h3`
  margin: 0;
  font-size: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Book = styled.span`
  font-size: 13px;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Meta = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: var(--muted);
`;

export default ReviewCard;