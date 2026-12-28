import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import { useAuthStore } from '../store/authStore';
import { logout } from '../api/authApi';
import SearchBar from './SearchBar';

function Header() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const checked = useAuthStore((s) => s.checked);
  const clearUser = useAuthStore((s) => s.clearUser);
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get('keyword') ?? ''; // 지금 검색 중인 단어

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      clearUser(); // 서버 요청이 실패해도 화면에서는 로그아웃 처리
      navigate('/');
    }
  };

  // 어느 화면에서 검색해도 홈으로 가서 결과를 보여줌. 빈칸이면 전체 목록
  const handleSearch = (text) => {
    navigate(text ? `/?keyword=${encodeURIComponent(text)}` : '/');
  };

  return (
    <Bar>
      <Inner>
        <Logo to="/"><span>Book</span>Time</Logo>
        <SearchBar key={keyword} keyword={keyword} onSearch={handleSearch} />
        {checked && (
          <Nav>
            {user ? (
              <>
                <WriteLink to="/reviews/new">리뷰 쓰기</WriteLink>
                <Nickname to="/me">{user.nickname}님</Nickname>
                <NavButton type="button" onClick={handleLogout}>로그아웃</NavButton>
              </>

            ) : (
              <>
                <NavLink to="/login">로그인</NavLink>
                <NavLink to="/signup">회원가입</NavLink>
              </>
            )}
          </Nav>
        )}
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
  gap: 12px 24px;
  @media (max-width: 700px) { flex-wrap: wrap; column-gap: 0; } /* 좁으면 검색창이 둘째 줄로 */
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
  align-items: center;
  gap: 8px;
  white-space: nowrap; /* 글자가 두 줄로 꺾이지 않게 */

  /* 휴대폰처럼 좁은 화면에서는 버튼을 조금 작게 */
  @media (max-width: 500px) {
    gap: 0;
    a, button { padding: 8px; font-size: 13px; }
  }
`;

const Nickname = styled(Link)`
  margin-right: 4px;
  color: var(--text);
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  &:hover { color: var(--accent-text); }
  @media (max-width: 500px) {
    max-width: 96px;
    overflow: hidden;
    text-overflow: ellipsis; /* 닉네임이 길면 ... 으로 */
  }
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

const WriteLink = styled(Link)`
  padding: 8px 16px;
  margin-right: 8px;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-weight: 700;
  font-size: 14px;
  text-decoration: none;
`;

const NavButton = styled.button`
  padding: 8px 14px;
  border: 0;
  border-radius: 10px;
  background: none;
  color: var(--accent-text);
  font-weight: 700;
  font-size: 14px;
  &:hover { background: var(--accent-soft); }
`;

export default Header;