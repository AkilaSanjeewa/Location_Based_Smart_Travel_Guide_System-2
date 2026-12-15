import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../lib/api.js';

const AuthContext = createContext(null);

const TOKEN_KEY = 'tourism_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('checking'); // checking | authed | anon

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setUser(null);
    setStatus('anon');
  }, []);

  const setSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setStatus('authed');
  }, []);

  const refreshMe = useCallback(async () => {
    if (!token) {
      setUser(null);
      setStatus('anon');
      return null;
    }
    try {
      const res = await authApi.me(token);
      setUser(res.user);
      setStatus('authed');
      return res.user;
    } catch {
      logout();
      return null;
    }
  }, [logout, token]);

  const login = useCallback(
    async ({ email, password }) => {
      const res = await authApi.login({ email, password });
      setSession(res.token, res.user);
      return res.user;
    },
    [setSession]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const res = await authApi.register({ name, email, password });
      setSession(res.token, res.user);
      return res.user;
    },
    [setSession]
  );

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const value = useMemo(
    () => ({
      token,
      user,
      status,
      isAuthenticated: status === 'authed',
      login,
      register,
      logout,
      refreshMe,
    }),
    [token, user, status, login, register, logout, refreshMe]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

