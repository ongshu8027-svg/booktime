import { Link } from 'react-router-dom';
import styled from 'styled-components';

function NotFoundPage() {
  return (
    <Page>
      <Mascot src="/booktime-icon.png" alt="" />
      <Title>페이지를 찾을 수 없어요</Title>
      <Text>주소가 잘못되었거나 사라진 페이지예요.</Text>
      <HomeLink to="/">홈으로 가기</HomeLink>
    </Page>
  );
}

const Page = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 24px;
  text-align: center;
`;

const Mascot = styled.img`
  width: 160px;
  height: auto;
`;

const Title = styled.h1`
  margin: 20px 0 10px;
  font-size: 26px;
`;

const Text = styled.p`
  margin: 0 0 24px;
  color: var(--muted);
`;

const HomeLink = styled(Link)`
  padding: 12px 22px;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-weight: 700;
  text-decoration: none;
`;

export default NotFoundPage;