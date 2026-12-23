import styled from 'styled-components';

// 표지 사진이 있으면 사진, 없으면 책 제목으로 만든 대체 표지
function BookCover({ src, title }) {
  if (src) {
    return <Photo src={src} alt={`${title} 표지`} />;
  }
  return <Fallback>{title}</Fallback>;
}

const Photo = styled.img`
  display: block;
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
`;

const Fallback = styled.div`
  width: 100%;
  aspect-ratio: 3 / 4;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-family: 'Gowun Batang', serif;
  font-size: 20px;
  font-weight: 700;
  text-align: center;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

export default BookCover;