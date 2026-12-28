import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute() {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    // Remember where the user was going, so we can return there after sign in.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />; // shows the matching child route
}
