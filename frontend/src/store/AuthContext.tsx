import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { User } from '@/types';
import { authApi } from '@/features/auth/api/auth.api';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * We deliberately keep this as a small Context rather than reaching for a
 * global state library: TanStack Query already owns all server data, so
 * the only "client state" left is "who is logged in", which fits Context
 * cleanly without extra dependencies.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, [token]);

  const login = useCallback(
    (newToken: string, newUser: User) => {
      // Wipe any cached data left over from a previous session in this
      // browser tab (e.g. an Admin's project/task lists) before a new
      // user's data starts loading, so nothing from the old session can
      // ever flash on screen for the new one.
      queryClient.clear();
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));
      setToken(newToken);
      setUser(newUser);
    },
    [queryClient]
  );

  const logout = useCallback(() => {
    authApi.logout().catch(() => {});
    queryClient.clear();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, isAuthenticated: Boolean(token), login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
