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