import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import {
  apiRequest,
  AuthSessionError,
  clearAuthSession,
  getStoredRefreshToken,
  getStoredToken,
  getStoredUser,
  hasActiveSessionFlag,
  refreshAccessToken,
  saveAuthSession,
} from '../services/api';
import { useToast } from './ToastContext';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (identifier: string, password: string, rememberMe?: boolean) => Promise<User>;
  register: (formData: Record<string, unknown>) => Promise<User>;
  logout: () => Promise<void>;
  updateUserContext: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { success, error } = useToast();

  useEffect(() => {
    const onRefreshed = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.access_token) {
        setToken(detail.access_token);
      }
      if (detail?.user) {
        setUser(detail.user);
      }
    };
    window.addEventListener('skincare:session-refreshed', onRefreshed);
    return () => window.removeEventListener('skincare:session-refreshed', onRefreshed);
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      const activeToken = getStoredToken();
      const refreshToken = getStoredRefreshToken();

      if (activeToken || refreshToken) {
        try {
          if (!activeToken && refreshToken) {
            await refreshAccessToken();
          }
          const userData = await apiRequest<User>('/auth/me');
          setUser(userData);
          const rememberMe = localStorage.getItem('skincare_remember_me') !== '0';
          const latestToken = getStoredToken();
          if (latestToken) {
            saveAuthSession(latestToken, getStoredRefreshToken() || undefined, userData, rememberMe);
          }
        } catch (e) {
          if (e instanceof AuthSessionError) {
            setUser(null);
            setToken(null);
            clearAuthSession();
          }
        }
      } else if (hasActiveSessionFlag()) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          try {
            const userData = await apiRequest<User>('/auth/me');
            setUser(userData);
            setToken(refreshed);
          } catch {
            clearAuthSession();
          }
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (identifier: string, password: string, rememberMe: boolean = true): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await apiRequest<{ access_token: string; refresh_token?: string; user: User }>('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), password, remember_me: rememberMe }),
      });

      setToken(res.access_token);
      setUser(res.user);
      saveAuthSession(res.access_token, res.refresh_token, res.user, rememberMe);
      success(`Welcome back, ${res.user.full_name}!`);
      return res.user;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed.';
      error(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (formData: Record<string, unknown>): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await apiRequest<{ access_token: string; refresh_token?: string; user: User }>('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      setToken(res.access_token);
      setUser(res.user);
      saveAuthSession(res.access_token, res.refresh_token, res.user, true);
      success("Account created successfully! Let's tailor your skin intelligence profile.");
      return res.user;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed.';
      error(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    const refreshToken = getStoredRefreshToken();
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
    } catch {
      // Clear local session even if server is unreachable
    }

    setUser(null);
    setToken(null);
    clearAuthSession();
    success('You have been logged out safely.');
  };

  const updateUserContext = (updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      const rememberMe = localStorage.getItem('skincare_remember_me') !== '0';
      const currentToken = getStoredToken();
      if (currentToken) {
        saveAuthSession(currentToken, getStoredRefreshToken() || undefined, updated, rememberMe);
      }
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        updateUserContext,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
