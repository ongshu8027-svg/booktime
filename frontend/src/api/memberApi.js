// 응답 처리 공통: 실패하면 서버가 보낸 message로 에러를 던짐
async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || '요청에 실패했습니다.');
  }
  return data;
}

export function checkLoginId(loginId) {
  return fetch(`/api/members/check-login-id?loginId=${encodeURIComponent(loginId)}`)
    .then(handleResponse);
}

export function checkNickname(nickname) {
  return fetch(`/api/members/check-nickname?nickname=${encodeURIComponent(nickname)}`)
    .then(handleResponse);
}

export function signup({ loginId, password, nickname, email }) {
  return fetch('/api/members', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId, password, nickname, email }),
  }).then(handleResponse);
}