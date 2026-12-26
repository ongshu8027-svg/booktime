import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { likeReview, unlikeReview } from '../api/reviewApi';
import { useAuthStore } from '../store/authStore';

function LikeButton({ reviewId, initialLiked, initialCount }) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [sending, setSending] = useState(false); // 요청을 보내는 중인지
  const [error, setError] = useState('');

  const handleClick = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setSending(true);
    setError('');
    try {
      // 이미 눌렀으면 취소, 아니면 좋아요
      const result = liked ? await unlikeReview(reviewId) : await likeReview(reviewId);
      setLiked(result.liked);
      setCount(result.likeCount);
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Wrap>
      <Button type="button" aria-pressed={liked} disabled={sending} $liked={liked} onClick={handleClick}>
        <span aria-hidden="true">{liked ? '♥' : '♡'}</span>
        좋아요 {count}개
      </Button>
      {error && <ErrorText role="alert">{error}</ErrorText>}
    </Wrap>
  );
}

const Wrap = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 16px;
  border: 1px solid ${(p) => (p.$liked ? '#C2412D' : 'var(--line)')};
  border-radius: 999px;
  background: ${(p) => (p.$liked ? '#FBEDE8' : 'var(--card)')};
  color: ${(p) => (p.$liked ? '#A8321E' : 'var(--text)')};
  font-size: 14px;
  span { font-size: 18px; color: #C2412D; }
`;

const ErrorText = styled.span`
  font-size: 13px;
  color: #A8321E;
`;

export default LikeButton;