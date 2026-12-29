import { useState } from 'react';
import { changePassword } from '../api/memberApi';
import { Card, ErrorMsg, Field, Input, Label, Saved, SubmitButton, SubmitError, Title } from './formStyles';

const EMPTY = { currentPassword: '', newPassword: '', newPasswordConfirm: '' };

function validate(form) {
  const errors = {};
  if (!form.currentPassword) errors.currentPassword = '현재 비밀번호를 입력해주세요.';
  if (form.newPassword.length < 8 || form.newPassword.length > 20) errors.newPassword = '비밀번호는 8~20자로 입력해주세요.';
  if (form.newPassword !== form.newPasswordConfirm) errors.newPasswordConfirm = '새 비밀번호가 일치하지 않습니다.';
  return errors;
}

function PasswordForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSaved(false);

    const newErrors = validate(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    try {
      await changePassword(form);
      setForm(EMPTY); // 바꾼 뒤에는 입력한 비밀번호를 화면에 남기지 않음
      setSaved(true);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card onSubmit={handleSubmit} noValidate>
      <Title>비밀번호 변경</Title>

      <Field>
        <Label htmlFor="currentPassword">현재 비밀번호</Label>
        <Input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={handleChange}
        />
        {errors.currentPassword && <ErrorMsg>{errors.currentPassword}</ErrorMsg>}
      </Field>

      <Field>
        <Label htmlFor="newPassword">새 비밀번호</Label>
        <Input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          value={form.newPassword}
          onChange={handleChange}
        />
        {errors.newPassword && <ErrorMsg>{errors.newPassword}</ErrorMsg>}
      </Field>

      <Field>
        <Label htmlFor="newPasswordConfirm">새 비밀번호 확인</Label>
        <Input
          id="newPasswordConfirm"
          name="newPasswordConfirm"
          type="password"
          autoComplete="new-password"
          value={form.newPasswordConfirm}
          onChange={handleChange}
        />
        {errors.newPasswordConfirm && <ErrorMsg>{errors.newPasswordConfirm}</ErrorMsg>}
      </Field>

      {submitError && <SubmitError role="alert">{submitError}</SubmitError>}
      {saved && <Saved role="status">비밀번호를 바꿨어요.</Saved>}

      <SubmitButton type="submit" disabled={saving}>{saving ? '바꾸는 중...' : '비밀번호 변경'}</SubmitButton>
    </Card>
  );
}

export default PasswordForm;