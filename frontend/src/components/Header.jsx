import { Link } from 'react-router-dom';
import styled from 'styled-components';

function Header() {
  return (
    <Bar>
      <Inner>
        <Logo to="/"><span>Book</span>Time</Logo>
        <Nav>
          <NavLink to="/signup">회원가입</NavLink>
        </Nav>
      </Inner>
    </Bar>
  );
}

const Bar = styled.header`
  background: var(--card);
  border-bottom: 1px solid var(--line);
`;

const Inner = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  padding: 14px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Logo = styled(Link)`
  font-family: 'Gowun Batang', serif;
  font-size: 24px;
  font-weight: 700;
  color: var(--text);
  text-decoration: none;
  span { color: var(--accent); }
`;

const Nav = styled.nav`
  display: flex;
  gap: 8px;
`;

const NavLink = styled(Link)`
  padding: 8px 14px;
  border-radius: 10px;
  color: var(--accent-text);
  font-weight: 700;
  font-size: 14px;
  text-decoration: none;
  &:hover { background: var(--accent-soft); }
`;

export default Header;