import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { fetchCategories } from '../api/categoryApi';

function HomePage() {
  const [categories, setCategories] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((e) => setError(e.message));
  }, []);

  const selected = categories.find((c) => c.categoryId === selectedId);

  return (
    <Page>
      {error && <ErrorText>{error}</ErrorText>}

      <ChipRow>
        <Chip $active={selectedId === null} onClick={() => setSelectedId(null)}>
          전체
        </Chip>
        {categories.map((c) => (
          <Chip
            key={c.categoryId}
            $active={c.categoryId === selectedId}
            onClick={() => setSelectedId(c.categoryId)}
          >
            {c.name}
          </Chip>
        ))}
      </ChipRow>

      {selected && selected.children.length > 0 && (
        <SubRow>
          <SubLabel>세부 장르</SubLabel>
          {selected.children.map((sub) => (
            <SubChip key={sub.categoryId}>{sub.name}</SubChip>
          ))}
        </SubRow>
      )}
    </Page>
  );
}

const Page = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  padding: 32px 24px;
`;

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
  border: 1px solid #E6E2DB;
  background: var(--card);
  color: var(--text);
  font-size: 13px;
`;

const ErrorText = styled.p`
  color: #A8321E;
`;

export default HomePage;