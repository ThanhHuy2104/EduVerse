import { useState, createContext, useContext, useEffect, useCallback } from "react";
import { toast } from "sonner";

import { signin, logout } from "../features/auth/services/auth.service.js";

export const AuthContext = createContext(null);

const readStoredSession = () => {
  const token = sessionStorage.getItem("accessToken");

  try {
    const raw = sessionStorage.getItem("user");
    const user = raw ? JSON.parse(raw) : null;
    if (token && user) return { token, user };
  } catch {
    // Ignore invalid stored user and clear the incomplete session below.
  }

  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("user");
  return { token: null, user: null };
};

export const AuthProvider = ({ children }) => {
  const [{ token: accessToken, user }, setSession] = useState(readStoredSession);

  const clearSession = useCallback(() => {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("user");
    setSession({ token: null, user: null });
  }, []);

  useEffect(() => {
    const handleExpire = () => {
      clearSession();
      toast.warning("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.");
    };

    const handleRefreshed = (event) => {
      const nextToken = event.detail?.accessToken;
      if (!nextToken) return;

      setSession((current) =>
        current.user ? { ...current, token: nextToken } : current,
      );
    };

    window.addEventListener("auth:expired", handleExpire);
    window.addEventListener("auth:refreshed", handleRefreshed);

    return () => {
      window.removeEventListener("auth:expired", handleExpire);
      window.removeEventListener("auth:refreshed", handleRefreshed);
    };
  }, [clearSession]);

  const SignIn = async (dataUser) => {
    const response = await signin(dataUser);
    const { accessToken: nextToken, user: signedUser } = response;

    sessionStorage.setItem("accessToken", nextToken);
    sessionStorage.setItem("user", JSON.stringify(signedUser));

    setSession({ token: nextToken, user: signedUser });

    return signedUser;
  };

  const Logout = async () => {
    try {
      await logout();
    } finally {
      clearSession();
    }
  };

  const value = {
    user,
    accessToken,
    isAuthenticated: Boolean(accessToken && user),
    SignIn,
    Logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
