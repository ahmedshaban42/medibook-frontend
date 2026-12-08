'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as api from './endpoints';
import { decodeToken, readSession, ROLE_HOME, writeSession, type Session } from './session';
import { humanizeName } from './format';
import type { Role } from './types';

interface AuthContextValue {
  session: Session | null;
  ready: boolean;
  login: (role: Role, email: string, password: string, name?: string) => Promise<Session>;
  adoptSession: (session: Session) => void;
  updateSession: (patch: Partial<Session>) => void;
  logout: (redirect?: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function buildSession(role: Role, email: string, name: string, tokens: { accesstoken: string; refreshtoken: string }): Session {
  const payload = decodeToken(tokens.accesstoken);
  return {
    role: payload?.role ?? role,
    userId: payload?.id ?? 0,
    accessToken: tokens.accesstoken,
    refreshToken: tokens.refreshtoken,
    email,
    name: name || humanizeName(email),
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setSession(readSession());
    setReady(true);
    const sync = () => setSession(readSession());
    window.addEventListener('medibook:session', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('medibook:session', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const login = useCallback(async (role: Role, email: string, password: string, name?: string) => {
    const result =
      role === 'patient'
        ? await api.loginPatient(email, password)
        : role === 'doctor'
          ? await api.loginDoctor(email, password)
          : await api.loginAdmin(email, password);
    const next = buildSession(role, email, name ?? '', result);
    writeSession(next);
    setSession(next);

    // الـ login مش بيرجع الاسم، فبنجيبه من البروفايل. لو الطلب فشل، الدخول بيكمل بالاسم من الإيميل.
    try {
      const realName =
        role === 'patient'
          ? (await api.patientProfile()).patient.patientName
          : role === 'doctor'
            ? (await api.doctorProfile()).doctor.doctorName
            : (await api.adminProfile()).admin.adminName;
      if (realName) {
        const withName = { ...next, name: realName };
        writeSession(withName);
        setSession(withName);
        return withName;
      }
    } catch {
      /* البروفايل مش متاح، نسيب الاسم اللي اتطلع من الإيميل */
    }
    return next;
  }, []);

  const adoptSession = useCallback((next: Session) => {
    writeSession(next);
    setSession(next);
  }, []);

  const updateSession = useCallback((patch: Partial<Session>) => {
    const current = readSession();
    if (!current) return;
    const next = { ...current, ...patch };
    writeSession(next);
    setSession(next);
  }, []);

  const logout = useCallback(
    async (redirect = true) => {
      const current = readSession();
      writeSession(null);
      setSession(null);
      if (current) {
        try {
          await api.signOut(current.role, current.accessToken, current.refreshToken);
        } catch {
          /* token may already be blacklisted or expired; the local session is gone either way */
        }
      }
      if (redirect) router.replace('/login');
    },
    [router],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ session, ready, login, adoptSession, updateSession, logout }),
    [session, ready, login, adoptSession, updateSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}

export function homeFor(role: Role): string {
  return ROLE_HOME[role];
}
