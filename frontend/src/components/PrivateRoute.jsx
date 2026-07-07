import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    window.history.pushState(null, '', '/login');
    return null;
  }
  return children;
}
