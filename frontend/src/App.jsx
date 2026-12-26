import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import RequireAuth from './components/RequireAuth';
import HomePage from './pages/HomePage';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import ReviewDetailPage from './pages/ReviewDetailPage';
import ReviewFormPage from './pages/ReviewFormPage';
import MyPage from './pages/MyPage';
import { useAuthStore } from './store/authStore';
import NotFoundPage from './pages/NotFoundPage';
import Footer from './components/Footer';

function App() {
  const init = useAuthStore((s) => s.init);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reviews/:reviewId" element={<ReviewDetailPage />} />
        <Route
          path="/reviews/new"
          element={<RequireAuth><ReviewFormPage key="new" /></RequireAuth>}
        />
        <Route
          path="/reviews/:reviewId/edit"
          element={<RequireAuth><ReviewFormPage key="edit" /></RequireAuth>}
        />
        <Route path="/me" element={<RequireAuth><MyPage /></RequireAuth>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;