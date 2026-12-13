import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { login } from '../api/authApi';
import { useAuthStore } from '../store/authStore';

function LoginPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const [form, setForm] = useState({ loginId: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.loginId.trim() || !form.password) {
      setError('아이디와 비밀번호를 입력해주세요.');
      return;
    }
    try {
      const me = await login(form);
      setUser(me);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Wrap>
      <Card onSubmit={handleSubmit} noValidate>
        <Title>로그인</Title>

        <Field>
          <Label htmlFor="loginId">아이디</Label>
          <Input id="loginId" name="loginId" value={form.loginId} onChange={handleChange} autoComplete="username" />
        </Field>

        <Field>
          <Label htmlFor="password">비밀번호</Label>
          <Input id="password" name="password" type="password" value={form.password} onChange={handleChange} autoComplete="current-password" />
        </Field>

        {error && <SubmitError role="alert">{error}</SubmitError>}

        <SubmitButton type="submit">로그인</SubmitButton>
        <SignupText>아직 회원이 아니신가요? <Link to="/signup">회원가입</Link></SignupText>
      </Card>
    </Wrap>
  );
}

const Wrap = styled.div`
  display: flex;
  justify-content: center;
  padding: 48px 24px;
`;

const Card = styled.form`
  width: 100%;
  max-width: 420px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Title = styled.h2`
  font-size: 24px;
  text-align: center;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 13px;
  font-weight: 500;
`;

const Input = styled.input`
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  font-size: 14px;
  &:focus { outline: none; border-color: var(--accent); }
`;

const SubmitError = styled.div`
  font-size: 13px;
  color: #A8321E;
  background: #FBEDE8;
  border-radius: 8px;
  padding: 10px 12px;
`;

const SubmitButton = styled.button`
  height: 48px;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
`;

const SignupText = styled.p`
  margin: 0;
  font-size: 13px;
  text-align: center;
  color: var(--muted);
  a { color: var(--accent-text); font-weight: 700; }
`;

export default LoginPage;