async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || '요청에 실패했습니다.');
  }
  return data;
}

// 리뷰 목록: categoryId가 없으면 전체
export function fetchReviews({ categoryId, page = 1, size = 12 }) {
  const params = new URLSearchParams({ page, size });
  if (categoryId) {
    params.set('categoryId', categoryId);
  }
  return fetch(`/api/reviews?${params}`).then(handleResponse);
}