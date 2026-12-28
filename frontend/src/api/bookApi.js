import { handleResponse, request } from './client';

// 책 검색 (카카오 책 검색을 우리 백엔드가 대신 불러줌)
export function searchBooks(query) {
  const params = new URLSearchParams({ query });
  return request(`/api/books/search?${params}`).then(handleResponse);
}