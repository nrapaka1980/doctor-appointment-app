import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from '../auth/client';

function ProtectedRoute({ children }) {
  const { data: session, isPending } = useSession();
  const location = useLocation();

  if (isPending) {
    return <p className="muted">Loading&hellip;</p>;
  }

  if (!session) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  return children;
}

export default ProtectedRoute;
