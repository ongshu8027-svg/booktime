import { useState } from 'react';
import styled from 'styled-components';
import CommentForm from './CommentForm';

// 댓글 하나와 거기 달린 답글들
function CommentItem({ comment, replies, user, onReply, onDelete }) {
  const [open, setOpen] = useState(false);       // 답글을 펼쳤는지
  const [writing, setWriting] = useState(false); // 답글 입력칸을 열었는지

  const handleReply = async (content) => {
    await onReply(content, comment.commentId);
    setWriting(false);
    setOpen(true); // 방금 쓴 답글이 보이게 펼침
  };

  return (
    <Item>
      <CommentBody comment={comment} user={user} onDelete={onDelete} />

      <Actions>
        {replies.length > 0 && (
          <TextButton type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? '답글 접기' : `답글 ${replies.length}개 보기`}
          </TextButton>
        )}
        {user && !comment.deleted && (
          <TextButton type="button" onClick={() => setWriting(!writing)}>
            {writing ? '취소' : '답글 쓰기'}
          </TextButton>
        )}
      </Actions>

      {writing && <CommentForm label="답글" onSubmit={handleReply} />}

      {open && replies.length > 0 && (
        <Replies>
          {replies.map((reply) => (
            <li key={reply.commentId}>
              <CommentBody comment={reply} user={user} onDelete={onDelete} />
            </li>
          ))}
        </Replies>
      )}
    </Item>
  );
}

// 이름, 시간, 내용. 댓글과 답글이 똑같이 씀
function CommentBody({ comment, user, onDelete }) {
  if (comment.deleted) {
    return <Deleted>삭제된 댓글입니다.</Deleted>;
  }
  return (
    <>
      <Meta>
        <strong>{comment.nickname}</strong>
        <span>{comment.createdAt.slice(0, 16).replace('T', ' ')}</span>
        {user?.memberId === comment.memberId && (
          <DeleteButton type="button" onClick={() => onDelete(comment.commentId)}>삭제</DeleteButton>
        )}
      </Meta>
      <Content>{comment.content}</Content>
    </>
  );
}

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

const Deleted = styled.p`
  margin: 0;
  font-size: 14px;
  color: var(--muted);
`;

const DeleteButton = styled.button`
  margin-left: auto;
  padding: 4px 8px;
  border: 0;
  background: none;
  color: #A8321E;
  font-size: 13px;
`;

const Actions = styled.div`
  display: flex;
  gap: 14px;
  &:not(:empty) { margin-top: 8px; }
`;

const TextButton = styled.button`
  padding: 4px 0;
  border: 0;
  background: none;
  color: var(--accent-text);
  font-size: 13px;
`;

/* 답글은 왼쪽 선과 들여쓰기로 구분 */
const Replies = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 14px 0 0;
  padding: 4px 0 4px 18px;
  border-left: 2px solid var(--line);
  list-style: none;
`;

export default CommentItem;