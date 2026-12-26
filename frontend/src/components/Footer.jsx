import styled from 'styled-components';

function Footer() {
  return (
    <Bar>
      <Inner>
        <span>© 2026 BookTime · 개인 포트폴리오 프로젝트</span>
        <a href="https://github.com/ongshu8027-svg/booktime" target="_blank" rel="noreferrer">
          GitHub
        </a>
      </Inner>
    </Bar>
  );
}

const Bar = styled.footer`
  position: sticky;
  top: 100vh; /* 내용이 짧아도 화면 맨 아래에 붙게 */
  border-top: 1px solid var(--line);
  background: var(--card);
`;

const Inner = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 16px;
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px;
  font-size: 13px;
  color: var(--muted);
  a { color: var(--accent-text); font-weight: 700; text-decoration: none; }
`;

export default Footer;