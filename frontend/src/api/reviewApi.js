import { handleResponse, request } from './client';

// 리뷰 목록: categoryId나 keyword가 없으면 그 조건은 빼고 보냄
export function fetchReviews({ categoryId, keyword, sort = 'latest', page = 1, size = 12 }) {
  const params = new URLSearchParams({ page, size, sort });
  if (categoryId) {
    params.set('categoryId', categoryId);
  }
  if (keyword) {
    params.set('keyword', keyword);
  }
  return request(`/api/reviews?${params}`).then(handleResponse);
}

// 인기 리뷰: 좋아요 많은 순
export function fetchPopularReviews(size = 4) {
  return request(`/api/reviews/popular?size=${size}`).then(handleResponse);
}

// 리뷰 상세
export function fetchReview(reviewId) {
  return request(`/api/reviews/${reviewId}`).then(handleResponse);
}

// 리뷰 삭제 (본인만)
export function deleteReview(reviewId) {
  return request(`/api/reviews/${reviewId}`, { method: 'DELETE' }).then(handleResponse);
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
  return request('/api/reviews', {
    method: 'POST',
    body: toFormData(review, coverImage),
  }).then(handleResponse);
}

// 리뷰 수정 (본인만). coverImage가 없으면 기존 사진 유지
export function updateReview(reviewId, review, coverImage) {
  return request(`/api/reviews/${reviewId}`, {
    method: 'PUT',
    body: toFormData(review, coverImage),
  }).then(handleResponse);
}

// 내가 쓴 리뷰 목록
export function fetchMyReviews({ page = 1, size = 12 }) {
  const params = new URLSearchParams({ page, size });
  return request(`/api/members/me/reviews?${params}`).then(handleResponse);
}

// 좋아요 / 좋아요 취소. 둘 다 { liked, likeCount }를 돌려받음
export function likeReview(reviewId) {
  return request(`/api/reviews/${reviewId}/likes`, { method: 'POST' }).then(handleResponse);
}

export function unlikeReview(reviewId) {
  return request(`/api/reviews/${reviewId}/likes`, { method: 'DELETE' }).then(handleResponse);
}

// 북마크 / 북마크 취소. 돌려받는 값은 없음
export function bookmarkReview(reviewId) {
  return request(`/api/reviews/${reviewId}/bookmarks`, { method: 'POST' }).then(handleResponse);
}

export function unbookmarkReview(reviewId) {
  return request(`/api/reviews/${reviewId}/bookmarks`, { method: 'DELETE' }).then(handleResponse);
}

// 내가 북마크한 리뷰 목록
export function fetchMyBookmarks({ page = 1, size = 12 }) {
  const params = new URLSearchParams({ page, size });
  return request(`/api/members/me/bookmarks?${params}`).then(handleResponse);
}