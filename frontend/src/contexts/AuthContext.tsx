'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { setTokens, clearTokens, apiFetch } from '@/lib/auth';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: string;
  is_email_verified: boolean;
  reputation_score: number;
  trust_score: number;
  profile_photo?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (identifier: string, password: string, expectedRole?: 'creator' | 'recruiter') => Promise<void>;
  register: (data: Record<string, unknown>) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch<{ data: AuthUser }>('/auth/me');
      setUser(res.data);
      localStorage.setItem('pramaan_user', JSON.stringify(res.data));
    } catch {
      setUser(null);
      clearTokens();
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('pramaan_user');
    const token = localStorage.getItem('pramaan_access_token');
    if (stored && token) {
      setUser(JSON.parse(stored));
      refreshUser().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [refreshUser]);

  const login = async (identifier: string, password: string, expectedRole?: 'creator' | 'recruiter') => {
    const res = await apiFetch<{ access_token: string; refresh_token: string; user: AuthUser }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ username_or_email: identifier, password }) },
    );
    if (expectedRole && res.user.role !== expectedRole) {
      throw new Error(`This is a ${res.user.role} account. Choose ${res.user.role === 'recruiter' ? 'Recruiter' : 'Creator'} sign in to continue.`);
    }
    setTokens(res.access_token, res.refresh_token);
    setUser(res.user);
    localStorage.setItem('pramaan_user', JSON.stringify(res.user));
    router.push(res.user.role === 'recruiter' ? '/recruiter' : '/dashboard');
  };

  const register = async (data: Record<string, unknown>) => {
    const res = await apiFetch<{ access_token: string; refresh_token: string; user: AuthUser }>(
      '/auth/register',
      { method: 'POST', body: JSON.stringify(data) },
    );
    setTokens(res.access_token, res.refresh_token);
    setUser(res.user);
    localStorage.setItem('pramaan_user', JSON.stringify(res.user));
    router.push(res.user.role === 'recruiter' ? '/recruiter' : '/dashboard');
  };

  const logout = async () => {
    const refresh = localStorage.getItem('pramaan_refresh_token');
    if (refresh) {
      try {
        await apiFetch('/auth/logout', { method: 'POST', body: JSON.stringify({ refresh_token: refresh }) });
      } catch { /* ignore */ }
    }
    clearTokens();
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
