import { handleResponse, request } from './client';

export function fetchCategories() {
  return request('/api/categories').then(handleResponse);
}