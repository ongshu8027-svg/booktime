import { handleResponse, request } from './client';

export function fetchComments(reviewId) {
  return request(`/api/reviews/${reviewId}/comments`).then(handleResponse);
}

export function createComment(reviewId, content) {
  return request(`/api/reviews/${reviewId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  }).then(handleResponse);
}

export function deleteComment(commentId) {
  return request(`/api/comments/${commentId}`, { method: 'DELETE' }).then(handleResponse);
}