import styled from 'styled-components';

function StarRating({ rating }) {
  return (
    <Stars role="img" aria-label={`별점 5점 만점에 ${rating}점`}>
      {'★'.repeat(rating)}
      <Empty>{'★'.repeat(5 - rating)}</Empty>
    </Stars>
  );
}

const Stars = styled.span`
  color: #C9822E;
  font-size: 14px;
  letter-spacing: 1px;
`;

const Empty = styled.span`
  color: var(--line);
`;

export default StarRating;