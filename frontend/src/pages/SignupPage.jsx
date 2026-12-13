import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { checkLoginId, checkNickname, signup } from '../api/memberApi';

const initialForm = { loginId: '', password: '', passwordConfirm: '', nickname: '', email: '' };

// 서버의 SignupRequest 검증 규칙과 똑같이 맞춤 (프론트 + 서버 둘 다 검사)
function validate(form) {
  const errors = {};
  if (!/^[a-zA-Z0-9]{4,20}$/.test(form.loginId)) errors.loginId = '아이디는 영문·숫자 4~20자로 입력해주세요.';
  if (form.password.length < 8 || form.password.length > 20) errors.password = '비밀번호는 8~20자로 입력해주세요.';
  if (form.password !== form.passwordConfirm) errors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
  if (!form.nickname.trim() || form.nickname.length > 30) errors.nickname = '닉네임은 1~30자로 입력해주세요.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = '이메일 형식이 올바르지 않습니다.';
  return errors;
}

function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [checked, setChecked] = useState({ loginId: false, nickname: false });
  const [checkMsg, setCheckMsg] = useState({ loginId: '', nickname: '' });
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // 아이디·닉네임을 고치면 중복 확인을 다시 해야 함
    if (name === 'loginId' || name === 'nickname') {
      setChecked((prev) => ({ ...prev, [name]: false }));
      setCheckMsg((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleCheck = async (field) => {
    const value = form[field];
    if (!value.trim()) return;
    try {
      const { available } = field === 'loginId' ? await checkLoginId(value) : await checkNickname(value);
      setChecked((prev) => ({ ...prev, [field]: available }));
      setCheckMsg((prev) => ({ ...prev, [field]: available ? '사용할 수 있어요.' : '이미 사용 중이에요.' }));
    } catch (e) {
      setCheckMsg((prev) => ({ ...prev, [field]: e.message }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // form 기본 동작(페이지 새로고침) 막기
    setSubmitError('');

    const newErrors = validate(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    if (!checked.loginId || !checked.nickname) {
      setSubmitError('아이디와 닉네임 중복 확인을 해주세요.');
      return;
    }

    try {
      await signup(form);
      alert('회원가입이 완료되었습니다!');
      navigate('/login');
    } catch (err) {
      setSubmitError(err.message);
    }
  };

  return (
    <Wrap>
      <Card onSubmit={handleSubmit} noValidate>
        <Title>회원가입</Title>

        <Field>
          <Label htmlFor="loginId">아이디</Label>
          <Row>
            <Input id="loginId" name="loginId" value={form.loginId} onChange={handleChange} />
            <CheckButton type="button" onClick={() => handleCheck('loginId')}>중복 확인</CheckButton>
          </Row>
          {errors.loginId && <ErrorMsg>{errors.loginId}</ErrorMsg>}
          {checkMsg.loginId && <Hint $ok={checked.loginId}>{checkMsg.loginId}</Hint>}
        </Field>

        <Field>
          <Label htmlFor="password">비밀번호</Label>
          <Input id="password" name="password" type="password" value={form.password} onChange={handleChange} />
          {errors.password && <ErrorMsg>{errors.password}</ErrorMsg>}
        </Field>

        <Field>
          <Label htmlFor="passwordConfirm">비밀번호 확인</Label>
          <Input id="passwordConfirm" name="passwordConfirm" type="password" value={form.passwordConfirm} onChange={handleChange} />
          {errors.passwordConfirm && <ErrorMsg>{errors.passwordConfirm}</ErrorMsg>}
        </Field>

        <Field>
          <Label htmlFor="nickname">닉네임</Label>
          <Row>
            <Input id="nickname" name="nickname" value={form.nickname} onChange={handleChange} />
            <CheckButton type="button" onClick={() => handleCheck('nickname')}>중복 확인</CheckButton>
          </Row>
          {errors.nickname && <ErrorMsg>{errors.nickname}</ErrorMsg>}
          {checkMsg.nickname && <Hint $ok={checked.nickname}>{checkMsg.nickname}</Hint>}
        </Field>

        <Field>
          <Label htmlFor="email">이메일</Label>
          <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
          {errors.email && <ErrorMsg>{errors.email}</ErrorMsg>}
        </Field>

        {submitError && <SubmitError role="alert">{submitError}</SubmitError>}

        <SubmitButton type="submit">가입하기</SubmitButton>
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

const Row = styled.div`
  display: flex;
  gap: 8px;
  & > input { flex: 1; }
`;

const Input = styled.input`
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  font-size: 14px;
  &:focus { outline: none; border-color: var(--accent); }
`;

const CheckButton = styled.button`
  flex: none;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--accent);
  border-radius: 10px;
  background: var(--card);
  color: var(--accent-text);
  font-size: 13px;
`;

const ErrorMsg = styled.span`
  font-size: 12px;
  color: #A8321E;
`;

const Hint = styled.span`
  font-size: 12px;
  color: ${(p) => (p.$ok ? '#56684F' : '#A8321E')};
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

export default SignupPage;