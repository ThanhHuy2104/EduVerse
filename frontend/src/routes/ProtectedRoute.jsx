import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const { user } = useAuth();

  // Chưa đăng nhập
  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  // Không có quyền truy cập
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
