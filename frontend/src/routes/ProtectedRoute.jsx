import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import ErrorPage from "../pages/ErrorPage.jsx";

function ProtectedRoute({ allowedRoles }) {
  const { user } = useAuth();

  // Chưa đăng nhập
  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  // Không có quyền truy cập
  if (!allowedRoles.includes(user.role)) {
    return (
      <ErrorPage
        type="forbidden"
        description="Tài khoản của bạn không có quyền truy cập vào trang này."
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
