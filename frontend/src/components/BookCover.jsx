import styled from 'styled-components';

// 대체 표지 색: 책 제목에 따라 하나가 정해짐 (같은 책은 항상 같은 색)
const COLORS = [
  ['#A08870', '#6B5F54'],
  ['#C08068', '#94503F'],
  ['#7F967E', '#4F6B55'],
  ['#8D89A8', '#5B5776'],
];

function pickColor(title) {
  let sum = 0;
  for (const ch of title) sum += ch.codePointAt(0);
  return COLORS[sum % COLORS.length];
}

// 표지 사진이 있으면 사진, 없으면 책 제목으로 만든 대체 표지
// height: 표지 높이(px). 안 보내면 220
function BookCover({ src, title, height = 220 }) {
  if (src) {
    return <Photo $height={height} src={src} alt={`${title} 표지`} />;
  }
  const [from, to] = pickColor(title);
  return <Fallback $height={height} $from={from} $to={to}>{title}</Fallback>;
}

const Photo = styled.img`
  display: block;
  width: 100%;
  height: ${(p) => p.$height}px;
  border-radius: 9px;
  background: #F5EDE6;
  object-fit: contain; /* 사진이 잘리지 않게 전체를 보여줌 */
`;

const Fallback = styled.div`
  width: 100%;
  height: ${(p) => p.$height}px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: linear-gradient(145deg, ${(p) => p.$from}, ${(p) => p.$to});
  color: #fff;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.35;
  text-align: center;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

export default BookCover;