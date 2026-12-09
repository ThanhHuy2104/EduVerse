import { createContext, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { signin, logout } from "../features/auth/services/auth.service.js";

export const AuthContext = createContext(null);

const readStoredSession = () => {
  const accessToken = sessionStorage.getItem("accessToken");

  try {
    const raw = sessionStorage.getItem("user");
    const user = raw ? JSON.parse(raw) : null;
    if (accessToken && user) return { accessToken, user };
  } catch {
    // Ignore invalid stored user and clear the incomplete session below.
  }

  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("user");
  return { accessToken: null, user: null };
};

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(readStoredSession);
  const { accessToken, user } = session;

  const clearSession = useCallback(() => {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("user");
    setSession({ accessToken: null, user: null });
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
        current.user ? { ...current, accessToken: nextToken } : current,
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
    const { accessToken: nextToken, user: signedUser } = await signin(dataUser);

    sessionStorage.setItem("accessToken", nextToken);
    sessionStorage.setItem("user", JSON.stringify(signedUser));

    setSession({ accessToken: nextToken, user: signedUser });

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

