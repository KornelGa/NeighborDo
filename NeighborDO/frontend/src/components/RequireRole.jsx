import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";

// Csak bejelentkezett (és ha megadva, adott szerepkörű) felhasználónak enged be.
export default function RequireRole({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
