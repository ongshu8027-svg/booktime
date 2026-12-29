import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { fetchMyProfile, updateMyProfile } from '../api/memberApi';
import { useAuthStore } from '../store/authStore';

// 서버의 ProfileUpdateRequest 검증 규칙과 똑같이 맞춤
function validate({ nickname, email }) {
  const errors = {};
  if (!nickname || nickname.length > 30) errors.nickname = '닉네임은 1~30자로 입력해주세요.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = '이메일 형식이 올바르지 않습니다.';
  return errors;
}

function ProfileForm() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [form, setForm] = useState(null); // 아직 못 받았으면 null
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saved, setSaved] = useState(false); // 방금 저장했는지
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let ignore = false;
    fetchMyProfile()
      .then((data) => {
        if (!ignore) setForm(data);
      })
      .catch((e) => {
        if (!ignore) setSubmitError(e.message);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSaved(false);

    // 앞뒤 공백은 빼고 검사, 저장
    const values = { nickname: form.nickname.trim(), email: form.email.trim() };
    const newErrors = validate(values);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    try {
      await updateMyProfile(values);
      setForm((prev) => ({ ...prev, ...values }));
      setUser({ ...user, nickname: values.nickname }); // 헤더의 닉네임도 바로 바뀌게
      setSaved(true);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <Message>{submitError || '불러오는 중...'}</Message>;
  }

  return (
    <Card onSubmit={handleSubmit} noValidate>
      <Title>내 정보 수정</Title>

      <Field>
        <Label htmlFor="loginId">아이디</Label>
        <Input id="loginId" value={form.loginId} disabled />
        <Hint>아이디는 바꿀 수 없어요.</Hint>
      </Field>

      <Field>
        <Label htmlFor="nickname">닉네임</Label>
        <Input id="nickname" name="nickname" value={form.nickname} onChange={handleChange} />
        {errors.nickname && <ErrorMsg>{errors.nickname}</ErrorMsg>}
      </Field>

      <Field>
        <Label htmlFor="email">이메일</Label>
        <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
        {errors.email && <ErrorMsg>{errors.email}</ErrorMsg>}
      </Field>

      {submitError && <SubmitError role="alert">{submitError}</SubmitError>}
      {saved && <Saved role="status">저장했어요.</Saved>}

      <SubmitButton type="submit" disabled={saving}>{saving ? '저장하는 중...' : '저장'}</SubmitButton>
    </Card>
  );
}

const Card = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 480px;
  padding: 28px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
`;

const Title = styled.h2`
  font-size: 20px;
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
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
  font-size: 14px;
  &:focus { outline: none; border-color: var(--accent); }
  &:disabled { background: var(--bg); color: var(--muted); }
`;

const Hint = styled.span`
  font-size: 12px;
  color: var(--muted);
`;

const ErrorMsg = styled.span`
  font-size: 12px;
  color: #A8321E;
`;

const SubmitError = styled.div`
  padding: 10px 12px;
  border-radius: 8px;
  background: #FBEDE8;
  font-size: 13px;
  color: #A8321E;
`;

const Saved = styled.div`
  font-size: 13px;
  color: #56684F;
`;

const SubmitButton = styled.button`
  height: 46px;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  &:disabled { opacity: 0.6; cursor: default; }
`;

const Message = styled.p`
  padding: 60px 0;
  text-align: center;
  color: var(--muted);
`;

export default ProfileForm;