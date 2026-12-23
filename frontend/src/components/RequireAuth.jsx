import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

function RequireAuth({ children }) {
  const user = useAuthStore((s) => s.user);
  const checked = useAuthStore((s) => s.checked);

  if (!checked) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default RequireAuth;