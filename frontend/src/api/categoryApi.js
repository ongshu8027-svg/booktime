import { handleResponse } from './client';

export function fetchCategories() {
  return fetch('/api/categories').then(handleResponse);
}