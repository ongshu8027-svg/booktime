export async function fetchCategories() {
  const res = await fetch('/api/categories');
  if (!res.ok) {
    throw new Error('카테고리를 불러오지 못했습니다.');
  }
  return res.json();
}