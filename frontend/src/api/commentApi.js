import { handleResponse, request } from './client';

export function fetchComments(reviewId) {
  return request(`/api/reviews/${reviewId}/comments`).then(handleResponse);
}

// parentId가 있으면 그 댓글에 달리는 답글, 없으면 그냥 댓글
export function createComment(reviewId, content, parentId) {
  return request(`/api/reviews/${reviewId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, parentId }),
  }).then(handleResponse);
}

export function deleteComment(commentId) {
  return request(`/api/comments/${commentId}`, { method: 'DELETE' }).then(handleResponse);
}