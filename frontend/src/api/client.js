// 서버가 쿠키로 준 CSRF 확인표 읽기 (없으면 빈 글자)
function readCsrfToken() {
  const cookie = document.cookie
    .split('; ')
    .find((c) => c.startsWith('XSRF-TOKEN='));
  return cookie ? cookie.slice('XSRF-TOKEN='.length) : '';
}

// fetch 대신 쓰는 함수: 데이터를 바꾸는 요청이면 확인표를 헤더에 붙임
export async function request(url, options = {}) {
  const method = options.method ?? 'GET';
  if (method === 'GET') return fetch(url, options);

  // 확인표가 아직 없으면(로그아웃 직후 등) 아무 GET이나 보내서 먼저 받아옴
  if (!readCsrfToken()) await fetch('/api/categories');

  return fetch(url, {
    ...options,
    headers: { ...options.headers, 'X-XSRF-TOKEN': readCsrfToken() },
  });
}

// 응답 처리 공통: 성공하면 데이터를 돌려주고, 실패하면 서버가 보낸 안내 문구로 에러를 던짐
export async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // 입력값 검사에서 걸렸으면 어느 칸이 왜 틀렸는지를 먼저 보여줌
    const message = data.errors?.[0]?.message || data.message || '요청에 실패했습니다.';
    throw new Error(message);
  }
  return data;
}