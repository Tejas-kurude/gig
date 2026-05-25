import type { AuthUser } from './api';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

export function setAuth(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getDashboardPath(role: string | null | undefined): string {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'job-giver') return '/job-giver/dashboard';
  if (role === 'job-seeker') return '/job-seeker/dashboard';
  return '/auth/role-selection';
}
