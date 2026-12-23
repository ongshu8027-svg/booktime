import styled from 'styled-components';

// selectedId: 지금 고른 카테고리 번호 (전체면 null), onSelect: 칩을 눌렀을 때 부를 함수
function CategoryChips({ categories, selectedId, onSelect }) {
  // 대분류를 골랐거나, 그 안의 소분류를 골랐으면 그 대분류를 찾음
  const parent = categories.find(
    (c) => c.categoryId === selectedId
      || c.children.some((sub) => sub.categoryId === selectedId),
  );

  return (
    <>
      <ChipRow>
        <Chip type="button" $active={selectedId === null} onClick={() => onSelect(null)}>
          전체
        </Chip>
        {categories.map((c) => (
          <Chip
            key={c.categoryId}
            type="button"
            $active={c === parent}
            onClick={() => onSelect(c.categoryId)}
          >
            {c.name}
          </Chip>
        ))}
      </ChipRow>

      {parent && parent.children.length > 0 && (
        <SubRow>
          <SubLabel>세부 장르</SubLabel>
          {parent.children.map((sub) => (
            <SubChip
              key={sub.categoryId}
              type="button"
              $active={sub.categoryId === selectedId}
              onClick={() => onSelect(sub.categoryId)}
            >
              {sub.name}
            </SubChip>
          ))}
        </SubRow>
      )}
    </>
  );
}

const ChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Chip = styled.button`
  height: 38px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$active ? 'var(--accent)' : '#E6E2DB')};
  background: ${(p) => (p.$active ? 'var(--accent)' : 'var(--card)')};
  color: ${(p) => (p.$active ? '#fff' : 'var(--text)')};
  font-size: 14px;
`;

const SubRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
`;

const SubLabel = styled.span`
  font-size: 12px;
  font-weight: 700;
  color: var(--muted);
  margin-right: 4px;
`;

const SubChip = styled.button`
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$active ? 'var(--accent)' : '#E6E2DB')};
  background: ${(p) => (p.$active ? 'var(--accent-soft)' : 'var(--card)')};
  color: ${(p) => (p.$active ? 'var(--accent-text)' : 'var(--text)')};
  font-size: 13px;
`;

export default CategoryChips;