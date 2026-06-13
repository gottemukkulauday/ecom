// ── Auth Context ─────────────────────────────
// Provides user info and auth functions to all components

import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Load user from localStorage on first render
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("shopwave_user");
    return saved ? JSON.parse(saved) : null;
  });

  // Login: save user + token
  const login = (userData) => {
    setUser(userData);
    localStorage.setItem("shopwave_user", JSON.stringify(userData));
  };

  // Logout: clear everything
  const logout = () => {
    setUser(null);
    localStorage.removeItem("shopwave_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for easy usage
export const useAuth = () => useContext(AuthContext);
