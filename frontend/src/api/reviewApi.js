async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    throw new Error('로그인이 필요합니다.');
  }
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

// 리뷰 상세
export function fetchReview(reviewId) {
  return fetch(`/api/reviews/${reviewId}`).then(handleResponse);
}

// 리뷰 삭제 (본인만)
export function deleteReview(reviewId) {
  return fetch(`/api/reviews/${reviewId}`, { method: 'DELETE' }).then(handleResponse);
}