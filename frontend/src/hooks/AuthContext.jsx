import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('ff_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('ff_token') || null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (token && !user) {
      api.me().then(setUser).catch(() => logout());
    }
  }, [token, user]);

  const saveSession = useCallback((data) => {
    setToken(data.token);
    const u = {
      userId: data.userId,
      username: data.username,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    };
    setUser(u);
    try {
      localStorage.setItem('ff_token', data.token);
      localStorage.setItem('ff_user', JSON.stringify(u));
    } catch {}
    return u;
  }, []);

  const login = useCallback(async (username, password) => {
    const data = await api.login(username, password);
    return saveSession(data);
  }, [saveSession]);

  const register = useCallback(async (payload) => {
    const data = await api.register(payload);
    return saveSession(data);
  }, [saveSession]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem('ff_token');
      localStorage.removeItem('ff_user');
    } catch {}
  }, []);

  const homePathForRole = (role) => {
    if (role === 'ROLE_ADMIN') return '/admin';
    if (role === 'ROLE_TEAM_LEADER') return '/leader';
    return '/volunteer';
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, homePathForRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
