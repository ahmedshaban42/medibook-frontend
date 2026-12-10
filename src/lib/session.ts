import type { Role, TokenPayload } from './types';

export const SESSION_KEY = 'medibook.session.v1';
const ROLE_COOKIE = 'medibook_role';

export interface Session {
  role: Role;
  userId: number;
  accessToken: string;
  refreshToken: string;
  /** Captured at sign-in. The API has no "get my profile" route, so this is the display identity. */
  email: string;
  name: string;
}

function syncRoleCookie(role: Role | null) {
  if (typeof document === 'undefined') return;
  document.cookie = role
    ? `${ROLE_COOKIE}=${role}; Path=/; Max-Age=604800; SameSite=Lax`
    : `${ROLE_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function decodeToken(token: string): TokenPayload | null {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const normalized = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );
    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}

export function readSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (!parsed?.accessToken || !parsed?.role) return null;
    syncRoleCookie(parsed.role);
    return parsed;
  } catch {
    return null;
  }
}

export function writeSession(session: Session | null) {
  if (typeof window === 'undefined') return;
  if (!session) {
    window.localStorage.removeItem(SESSION_KEY);
    syncRoleCookie(null);
    window.dispatchEvent(new Event('medibook:session'));
    return;
  }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  syncRoleCookie(session.role);
  window.dispatchEvent(new Event('medibook:session'));
}

export function getAccessToken(): string | null {
  return readSession()?.accessToken ?? null;
}

export const ROLE_HOME: Record<Role, string> = {
  patient: '/app',
  doctor: '/doctor',
  admin: '/admin',
};

export const ROLE_LABEL: Record<Role, string> = {
  patient: 'Patient',
  doctor: 'Doctor',
  admin: 'Administrator',
};