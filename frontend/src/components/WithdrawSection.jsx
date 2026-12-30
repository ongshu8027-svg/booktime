import { useState } from 'react';
import styled from 'styled-components';
import { withdraw } from '../api/memberApi';
import { Field, Input, Label, SubmitError } from './formStyles';

function WithdrawSection() {
  const [open, setOpen] = useState(false); // 비밀번호 입력칸을 펼쳤는지
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const close = () => {
    setOpen(false);
    setPassword('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) {
      setError('비밀번호를 입력해주세요.');
      return;
    }
    if (!window.confirm('정말 탈퇴할까요? 탈퇴하면 되돌릴 수 없습니다.')) return;

    setSending(true);
    setError('');
    try {
      await withdraw({ password });
      alert('탈퇴가 완료되었습니다. 이용해주셔서 감사합니다.');
      window.location.replace('/'); // 화면을 새로 열어서 남아 있는 로그인 정보까지 비움
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  };

  // 처음에는 작은 "회원 탈퇴" 글자만 보여줌
  if (!open) {
    return (
      <Wrap>
        <OpenButton type="button" onClick={() => setOpen(true)}>회원 탈퇴</OpenButton>
      </Wrap>
    );
  }

  return (
    <Wrap>
      <Box onSubmit={handleSubmit} noValidate>
        <Title>회원 탈퇴</Title>
        <Guide>
          <li>탈퇴하면 되돌릴 수 없고, 같은 아이디로 다시 가입할 수 없어요.</li>
          <li>작성한 리뷰와 댓글은 지워지지 않고 작성자가 &quot;탈퇴한 회원&quot;으로 표시돼요.</li>
          <li>글을 남기고 싶지 않다면 탈퇴하기 전에 직접 삭제해주세요.</li>
        </Guide>

        <Field>
          <Label htmlFor="withdrawPassword">비밀번호 확인</Label>
          <Input
            id="withdrawPassword"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        {error && <SubmitError role="alert">{error}</SubmitError>}

        <Buttons>
          <CancelButton type="button" onClick={close}>취소</CancelButton>
          <WithdrawButton type="submit" disabled={sending}>{sending ? '처리하는 중...' : '탈퇴하기'}</WithdrawButton>
        </Buttons>
      </Box>
    </Wrap>
  );
}

const Wrap = styled.section`
  margin-top: 28px;
`;

/* 자주 쓰는 버튼이 아니라서 눈에 덜 띄게 */
const OpenButton = styled.button`
  padding: 4px 0;
  border: none;
  background: none;
  color: var(--muted);
  font-size: 13px;
  text-decoration: underline;
`;

const Box = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 520px;
  padding: 28px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
`;

const Title = styled.h2`
  font-size: 20px;
`;

const Guide = styled.ul`
  margin: 0;
  padding-left: 18px;
  font-size: 14px;
  line-height: 1.8;
  color: var(--muted);
`;

const Buttons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`;

const CancelButton = styled.button`
  height: 42px;
  padding: 0 18px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
  font-size: 14px;
`;

const WithdrawButton = styled.button`
  height: 42px;
  padding: 0 18px;
  border: 1px solid #A8321E;
  border-radius: 10px;
  background: var(--card);
  color: #A8321E;
  font-size: 14px;
  font-weight: 700;
  &:disabled { opacity: 0.6; cursor: default; }
`;

export default WithdrawSection;