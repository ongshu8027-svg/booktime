import styled from 'styled-components';

// 이전 / 다음 버튼. 한 페이지뿐이면 아무것도 안 보여줌
function Pagination({ page, totalPages, onMove }) {
  if (totalPages <= 1) return null;

  return (
    <Wrap>
      <PageButton type="button" disabled={page <= 1} onClick={() => onMove(page - 1)}>
        이전
      </PageButton>
      <span>{page} / {totalPages}</span>
      <PageButton type="button" disabled={page >= totalPages} onClick={() => onMove(page + 1)}>
        다음
      </PageButton>
    </Wrap>
  );
}

const Wrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 32px;
  font-size: 14px;
`;

const PageButton = styled.button`
  height: 38px;
  padding: 0 16px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
  &:disabled { opacity: 0.4; cursor: default; }
`;

export default Pagination;