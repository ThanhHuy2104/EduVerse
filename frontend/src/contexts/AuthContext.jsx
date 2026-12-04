import { useState, createContext, useContext, useEffect, useCallback } from "react";

import { signin, logout } from "../features/auth/services/auth.service.js";

export const AuthContext = createContext(null);

const getExpiryTime = (token) => {
  if (!token) return 0;
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));
    return Number.isFinite(exp) ? exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [accessToken, setAccessToken] = useState(() => {
    const token = sessionStorage.getItem("accessToken");
    if (getExpiryTime(token) > Date.now()) return token;
    sessionStorage.removeItem("accessToken");
    return null;
  });
  const expiresAt = getExpiryTime(accessToken);

  const clearSession = useCallback(() => {
    sessionStorage.removeItem("accessToken");
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    const checkExpiry = () => {
      if (Date.now() >= expiresAt) clearSession();
    };
    const timer = window.setTimeout(checkExpiry, Math.max(0, expiresAt - Date.now()));
    document.addEventListener("visibilitychange", checkExpiry);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", checkExpiry);
    };
  }, [accessToken, expiresAt, clearSession]);

  const SignIn = async (dataUser) => {
    const response = await signin(dataUser);

    const { accessToken, user: signedUser } = response;

    sessionStorage.setItem("accessToken", accessToken);

    setAccessToken(accessToken);
    setUser(signedUser);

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
    isAuthenticated: !!accessToken,
    SignIn,
    Logout,
  };

  return (<AuthContext.Provider value={value}>{children}</AuthContext.Provider>);
};

export const useAuth = () => {
  return useContext(AuthContext);
};
