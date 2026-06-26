import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children }) {
  const { user } = useAuth();
  if (!user) {
    return null;
  }
  return children;
}
