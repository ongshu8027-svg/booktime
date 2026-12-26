import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { createComment, deleteComment, fetchComments } from '../api/commentApi';
import { useAuthStore } from '../store/authStore';

function CommentList({ reviewId }) {
  const user = useAuthStore((s) => s.user);

  const [comments, setComments] = useState(null); // 아직 못 받았으면 null
  const [content, setContent] = useState('');     // 입력칸에 쓴 글
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  // 처음 한 번 댓글 불러오기
  useEffect(() => {
    let ignore = false;
    fetchComments(reviewId)
      .then((data) => {
        if (!ignore) setComments(data);
      })
      .catch((e) => {
        if (!ignore) setError(e.message);
      });
    return () => {
      ignore = true;
    };
  }, [reviewId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending || !content.trim()) return;

    setSending(true);
    setError('');
    try {
      await createComment(reviewId, content);
      setContent('');
      setComments(await fetchComments(reviewId)); // 저장한 뒤 목록 다시 불러오기
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('이 댓글을 삭제할까요?')) return;
    setError('');
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.commentId !== commentId));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Section>
      <Heading>댓글 {comments ? comments.length : 0}개</Heading>

      {user ? (
        <Form onSubmit={handleSubmit}>
          <Input
            aria-label="댓글 내용"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={1000}
            placeholder="댓글을 남겨보세요"
          />
          <SubmitButton type="submit" disabled={sending || !content.trim()}>등록</SubmitButton>
        </Form>
      ) : (
        <Notice><Link to="/login">로그인</Link>하면 댓글을 쓸 수 있어요.</Notice>
      )}

      {error && <ErrorText role="alert">{error}</ErrorText>}

      {comments && comments.length === 0 && <Notice>아직 댓글이 없어요.</Notice>}

      {comments && comments.length > 0 && (
        <List>
          {comments.map((c) => (
            <Item key={c.commentId}>
              <Meta>
                <strong>{c.nickname}</strong>
                <span>{c.createdAt.slice(0, 16).replace('T', ' ')}</span>
                {user?.memberId === c.memberId && (
                  <DeleteButton type="button" onClick={() => handleDelete(c.commentId)}>삭제</DeleteButton>
                )}
              </Meta>
              <Content>{c.content}</Content>
            </Item>
          ))}
        </List>
      )}
    </Section>
  );
}

const Section = styled.section`
  margin-top: 28px;
  padding: 28px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(49, 38, 29, 0.06);
`;

const Heading = styled.h2`
  margin-bottom: 16px;
  font-size: 20px;
`;

const Form = styled.form`
  display: flex;
  gap: 8px;
`;

const Input = styled.input`
  flex: 1;
  min-width: 0;
  height: 44px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
  font: inherit;
  font-size: 14px;
  &:focus { outline: none; border-color: var(--accent); }
`;

const SubmitButton = styled.button`
  flex-shrink: 0;
  height: 44px;
  padding: 0 20px;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-weight: 700;
  &:disabled { opacity: 0.5; cursor: default; }
`;

const Notice = styled.p`
  margin: 0;
  padding: 14px 0;
  font-size: 14px;
  color: var(--muted);
  a { color: var(--accent-text); font-weight: 700; }
`;

const List = styled.ul`
  margin: 20px 0 0;
  padding: 0;
  list-style: none;
`;

const Item = styled.li`
  padding: 16px 0;
  border-top: 1px solid var(--line);
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  span { color: var(--muted); }
`;

const Content = styled.p`
  margin: 8px 0 0;
  font-size: 14px;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const DeleteButton = styled.button`
  margin-left: auto;
  padding: 4px 8px;
  border: 0;
  background: none;
  color: #A8321E;
  font-size: 13px;
`;

const ErrorText = styled.p`
  margin: 12px 0 0;
  font-size: 13px;
  color: #A8321E;
`;

export default CommentList;