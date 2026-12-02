import { useState, createContext, useContext } from "react";

import { signin, logout } from "../features/auth/services/auth.service.js";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [accessToken, setAccessToken] = useState(() =>
    sessionStorage.getItem("accessToken"),
  );

  const SignIn = async (dataUser) => {
    const response = await signin(dataUser);

    const { accessToken, user: signedUser } = response;

    sessionStorage.setItem("accessToken", accessToken);

    setAccessToken(accessToken);
    setUser(signedUser);

    return user;
  };

  const Logout = async () => {
    try {
      await logout();
    } finally {
      sessionStorage.removeItem("accessToken");
      setAccessToken(null);
      setUser(null);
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

export function useAuth() {
  return useContext(AuthContext);
}
