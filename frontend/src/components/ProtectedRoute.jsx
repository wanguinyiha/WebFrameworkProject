import { Navigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

// Route guard: visitors without a valid session are redirected to login.
// The intended destination is kept in router state so the user is sent
// back there after a successful login.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page">
        <div className="spinner" aria-label="Checking session" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
