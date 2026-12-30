import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { createComment, deleteComment, fetchComments } from '../api/commentApi';
import { useAuthStore } from '../store/authStore';
import CommentForm from './CommentForm';
import CommentItem from './CommentItem';

function CommentList({ reviewId }) {
  const user = useAuthStore((s) => s.user);

  const [comments, setComments] = useState(null); // 아직 못 받았으면 null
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

  // 댓글과 답글 저장. 답글이면 parentId가 들어옴
  const handleCreate = async (content, parentId) => {
    await createComment(reviewId, content, parentId);
    setComments(await fetchComments(reviewId)); // 저장한 뒤 목록 다시 불러오기
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('이 댓글을 삭제할까요?')) return;
    setError('');
    try {
      await deleteComment(commentId);
      setComments(await fetchComments(reviewId)); // 사라졌는지, 자리만 남았는지는 서버가 정함
    } catch (err) {
      setError(err.message);
    }
  };

  // 서버는 한 줄로 쭉 보내주니까, 댓글과 답글로 나눔
  const all = comments ?? [];
  const parents = all.filter((c) => c.parentId === null);
  const count = all.filter((c) => !c.deleted).length;

  return (
    <Section>
      <Heading>댓글 {count}개</Heading>

      {user ? (
        <CommentForm label="댓글" onSubmit={(content) => handleCreate(content)} />
      ) : (
        <Notice><Link to="/login">로그인</Link>하면 댓글을 쓸 수 있어요.</Notice>
      )}

      {error && <ErrorText role="alert">{error}</ErrorText>}

      {comments && comments.length === 0 && <Notice>아직 댓글이 없어요.</Notice>}

      {parents.length > 0 && (
        <List>
          {parents.map((parent) => (
            <CommentItem
              key={parent.commentId}
              comment={parent}
              replies={all.filter((c) => c.parentId === parent.commentId)}
              user={user}
              onReply={handleCreate}
              onDelete={handleDelete}
            />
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

const ErrorText = styled.p`
  margin: 12px 0 0;
  font-size: 13px;
  color: #A8321E;
`;

export default CommentList;