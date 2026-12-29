import styled from 'styled-components';

// 입력 화면에서 같이 쓰는 스타일
export const Card = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 28px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
`;

export const Title = styled.h2`
  font-size: 20px;
`;

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const Label = styled.label`
  font-size: 13px;
  font-weight: 500;
`;

export const Input = styled.input`
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
  font-size: 14px;
  &:focus { outline: none; border-color: var(--accent); }
`;

export const ErrorMsg = styled.span`
  font-size: 12px;
  color: #A8321E;
`;

export const SubmitError = styled.div`
  padding: 10px 12px;
  border-radius: 8px;
  background: #FBEDE8;
  font-size: 13px;
  color: #A8321E;
`;

export const Saved = styled.div`
  font-size: 13px;
  color: #56684F;
`;

export const SubmitButton = styled.button`
  height: 46px;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  &:disabled { opacity: 0.6; cursor: default; }
`;