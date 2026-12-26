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

// 글 내용(JSON)과 사진을 한 번에 보내기 위한 묶음
function toFormData(review, coverImage) {
  const formData = new FormData();
  formData.append('review', new Blob([JSON.stringify(review)], { type: 'application/json' }));
  if (coverImage) {
    formData.append('coverImage', coverImage);
  }
  return formData;
}

// 리뷰 작성
export function createReview(review, coverImage) {
  return fetch('/api/reviews', {
    method: 'POST',
    body: toFormData(review, coverImage),
  }).then(handleResponse);
}

// 리뷰 수정 (본인만). coverImage가 없으면 기존 사진 유지
export function updateReview(reviewId, review, coverImage) {
  return fetch(`/api/reviews/${reviewId}`, {
    method: 'PUT',
    body: toFormData(review, coverImage),
  }).then(handleResponse);
}

// 내가 쓴 리뷰 목록
export function fetchMyReviews({ page = 1, size = 12 }) {
  const params = new URLSearchParams({ page, size });
  return fetch(`/api/members/me/reviews?${params}`).then(handleResponse);
}