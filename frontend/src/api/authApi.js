async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || '요청에 실패했습니다.');
  }
  return data;
}

export function login({ loginId, password }) {
  return fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId, password }),
  }).then(handleResponse);
}

export async function logout() {
  const res = await fetch('/api/auth/logout', { method: 'POST' });
  if (!res.ok) throw new Error('로그아웃에 실패했습니다.');
}

// 로그인 안 했으면 null (401은 에러가 아니라 "비로그인 상태"라는 뜻)
export async function fetchMe() {
  const res = await fetch('/api/auth/me');
  if (res.status === 401) return null;
  return handleResponse(res);
}