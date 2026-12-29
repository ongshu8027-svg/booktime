import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { bookmarkReview, unbookmarkReview } from '../api/reviewApi';
import { useAuthStore } from '../store/authStore';

function BookmarkButton({ reviewId, initialBookmarked }) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const [bookmarked, setBookmarked] = useState(initialBookmarked);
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
      // 이미 북마크했으면 취소, 아니면 저장
      if (bookmarked) {
        await unbookmarkReview(reviewId);
      } else {
        await bookmarkReview(reviewId);
      }
      setBookmarked(!bookmarked); // 서버가 성공했을 때만 화면을 바꿈
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Wrap>
      <Button type="button" aria-pressed={bookmarked} disabled={sending} $on={bookmarked} onClick={handleClick}>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path
            d="M6 3h12v18l-6-4.5L6 21z"
            fill={bookmarked ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
        {bookmarked ? '북마크됨' : '북마크'}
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
  border: 1px solid ${(p) => (p.$on ? 'var(--accent)' : 'var(--line)')};
  border-radius: 999px;
  background: ${(p) => (p.$on ? 'var(--accent-soft)' : 'var(--card)')};
  color: ${(p) => (p.$on ? 'var(--accent-text)' : 'var(--text)')};
  font-size: 14px;
`;

const ErrorText = styled.span`
  font-size: 13px;
  color: #A8321E;
`;

export default BookmarkButton;