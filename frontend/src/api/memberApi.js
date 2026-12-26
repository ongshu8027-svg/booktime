// 응답 처리 공통: 실패하면 서버가 보낸 message로 에러를 던짐
import { handleResponse, request } from './client';

export function checkLoginId(loginId) {
  return request(`/api/members/check-login-id?loginId=${encodeURIComponent(loginId)}`)
    .then(handleResponse);
}

export function checkNickname(nickname) {
  return request(`/api/members/check-nickname?nickname=${encodeURIComponent(nickname)}`)
    .then(handleResponse);
}

export function signup({ loginId, password, nickname, email }) {
  return request('/api/members', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId, password, nickname, email }),
  }).then(handleResponse);
}