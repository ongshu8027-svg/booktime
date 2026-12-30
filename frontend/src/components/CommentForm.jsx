import { useState } from 'react';
import styled from 'styled-components';

// 댓글과 답글이 같이 쓰는 입력칸. label은 '댓글' 또는 '답글'
function CommentForm({ label, onSubmit }) {
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending || !content.trim()) return;

    setSending(true);
    setError('');
    try {
      await onSubmit(content);
      setContent('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Form onSubmit={handleSubmit}>
        <Input
          aria-label={`${label} 내용`}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={1000}
          placeholder={`${label}을 남겨보세요`}
        />
        <SubmitButton type="submit" disabled={sending || !content.trim()}>등록</SubmitButton>
      </Form>
      {error && <ErrorText role="alert">{error}</ErrorText>}
    </>
  );
}

const Form = styled.form`
  display: flex;
  gap: 8px;
  margin-top: 8px;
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

const ErrorText = styled.p`
  margin: 12px 0 0;
  font-size: 13px;
  color: #A8321E;
`;

export default CommentForm;