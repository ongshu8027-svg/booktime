import { useState } from 'react';
import styled from 'styled-components';

// keyword: 지금 검색 중인 단어 (없으면 ''), onSearch: 검색할 때 부를 함수
function SearchBar({ keyword, onSearch }) {
  const [text, setText] = useState(keyword); // 입력 중인 글자

  const handleSubmit = (e) => {
    e.preventDefault(); // form의 기본 동작(페이지 새로고침) 막기
    onSearch(text.trim());
  };

  return (
    <Form role="search" onSubmit={handleSubmit}>
      <Input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="리뷰 제목, 책 제목, 저자로 검색해보세요"
        aria-label="리뷰 검색"
        maxLength={100}
      />
      <SearchButton type="submit">검색</SearchButton>
    </Form>
  );
}

const Form = styled.form`
  display: flex;
  flex: 1;
  gap: 8px;
  max-width: 480px;
  @media (max-width: 700px) {
    order: 1; /* 로고, 메뉴 다음 순서로 */
    flex-basis: 100%;
    max-width: none;
  }
`;

const Input = styled.input`
  flex: 1;
  min-width: 0;
  height: 42px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
  font-size: 14px;
`;

const SearchButton = styled.button`
  height: 42px;
  padding: 0 18px;
  border: none;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-size: 14px;
`;

export default SearchBar;