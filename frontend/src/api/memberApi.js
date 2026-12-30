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

// 내 정보 보기 { loginId, nickname, email }
export function fetchMyProfile() {
  return request('/api/members/me').then(handleResponse);
}

// 내 정보 수정 (닉네임, 이메일)
export function updateMyProfile({ nickname, email }) {
  return request('/api/members/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname, email }),
  }).then(handleResponse);
}

// 비밀번호 변경
export function changePassword({ currentPassword, newPassword }) {
  return request('/api/members/me/password', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  }).then(handleResponse);
}

// 회원 탈퇴
export function withdraw({ password }) {
  return request('/api/members/me', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  }).then(handleResponse);
}