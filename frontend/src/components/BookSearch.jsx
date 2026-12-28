import { useState } from 'react';
import styled from 'styled-components';
import { searchBooks } from '../api/bookApi';

// onSelect: 책을 골랐을 때 부를 함수 ({ title, author }가 들어 있는 책 한 권을 넘김)
function BookSearch({ onSelect }) {
    const [query, setQuery] = useState('');
    const [books, setBooks] = useState(null); // 아직 검색 전이면 null, 결과가 없으면 []
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        const text = query.trim();
        if (!text || loading) return;

        setLoading(true);
        setError('');
        try {
            setBooks(await searchBooks(text));
        } catch (err) {
            setBooks(null);
            setError(err.message);
        } finally {
            setLoading(false); // 성공하든 실패하든 버튼을 다시 누를 수 있게
        }
    };

    const handleSelect = (book) => {
        onSelect(book);
        setBooks(null); // 고르면 목록 닫기
        setQuery('');
    };

    return (
        <Box>
            <Form role="search" onSubmit={handleSubmit}>
                <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="책을 검색하면 제목과 저자를 채워드려요"
                    aria-label="책 검색"
                    maxLength={100}
                />
                <SearchButton type="submit" disabled={loading}>
                    {loading ? '찾는 중...' : '책 찾기'}
                </SearchButton>
            </Form>

            {error && <ErrorText role="alert">{error}</ErrorText>}
            {books && books.length === 0 && <Empty>검색 결과가 없어요. 아래에 직접 입력해주세요.</Empty>}

            {books && books.length > 0 && (
                <Panel>
                    <List>
                        {books.map((book, index) => (
                            <li key={`${index}-${book.title}`}>
                                <BookButton type="button" onClick={() => handleSelect(book)}>
                                    {book.thumbnail ? <Thumb src={book.thumbnail} alt="" /> : <NoThumb />}
                                    <span>
                                        <Title>{book.title}</Title>
                                        <Info>{book.author} · {book.publisher}</Info>
                                    </span>
                                </BookButton>
                            </li>
                        ))}
                    </List>
                    <CloseButton type="button" onClick={() => setBooks(null)}>닫고 직접 입력하기</CloseButton>
                </Panel>
            )}
        </Box>
    );
}

const Box = styled.section`
  position: relative; /* 결과 목록(Panel)이 이 상자를 기준으로 뜸 */
  max-width: 480px;
  margin-bottom: 20px;
`;

const Form = styled.form`
  display: flex;
  gap: 8px;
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
  white-space: nowrap;
  &:disabled { opacity: 0.6; cursor: default; }
`;

/* 아래 폼을 밀어내지 않고 그 위에 떠서 나옴 */
const Panel = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 10;
  margin-top: 6px;
  padding: 8px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
  box-shadow: 0 8px 28px rgba(49, 38, 29, 0.16);
`;

const List = styled.ul`
  max-height: 320px;
  margin: 0;
  padding: 0;
  overflow-y: auto; /* 결과가 길면 목록 안에서만 스크롤 */
  list-style: none;
`;

const CloseButton = styled.button`
  width: 100%;
  margin-top: 6px;
  padding: 10px;
  border: none;
  border-top: 1px solid var(--line);
  background: none;
  color: var(--muted);
  font-size: 13px;
`;

const BookButton = styled.button`
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 10px;
  border: none;
  border-radius: 10px;
  background: none;
  color: var(--text);
  text-align: left;
  &:hover { background: var(--accent-soft); }
`;

const Thumb = styled.img`
  flex-shrink: 0;
  width: 44px;
  height: 64px;
  border-radius: 4px;
  object-fit: contain;
`;

/* 표지가 없는 책은 빈 네모로 자리만 맞춤 */
const NoThumb = styled.span`
  flex-shrink: 0;
  width: 44px;
  height: 64px;
  border-radius: 4px;
  background: var(--line);
`;

const Title = styled.span`
  display: block;
  font-size: 14px;
  font-weight: 700;
`;

const Info = styled.span`
  display: block;
  margin-top: 4px;
  font-size: 13px;
  color: var(--muted);
`;

const Empty = styled.p`
  margin: 14px 0 0;
  font-size: 14px;
  color: var(--muted);
`;

const ErrorText = styled.p`
  margin: 14px 0 0;
  font-size: 14px;
  color: #A8321E;
`;

export default BookSearch;