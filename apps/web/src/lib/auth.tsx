import React, { createContext, useContext, useState, useEffect } from 'react';

interface AuthState {
  token: string | null;
  user: { id: string; email: string; name: string } | null;
  login: (token: string, user: any) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('atlas_token'),
  );
  const [user, setUser] = useState<any>(
    JSON.parse(localStorage.getItem('atlas_user') || 'null'),
  );

  const login = (newToken: string, newUser: any) => {
    localStorage.setItem('atlas_token', newToken);
    localStorage.setItem('atlas_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('atlas_token');
    localStorage.removeItem('atlas_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
