/**
 * Authentication Service
 *
 * localStorage-based implementation for MVP.
 * Replace with real backend (Firebase Auth, Auth0, etc.) when ready.
 *
 * Auth model:
 * - Anonymous users: 1 free trial generation
 * - Registered users: 5 free generations
 * - Supports Google OAuth and email/password login
 */

const AUTH_KEY = 'ai_portrait_auth';
const USERS_KEY = 'ai_portrait_users';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  provider: 'email' | 'google';
  createdAt: string;
}

interface StoredUser extends User {
  passwordHash: string; // Simple hash for MVP; real backend uses bcrypt
}

// ============================================================
// Helpers
// ============================================================

function generateId(): string {
  return 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** Simple hash for MVP only. NOT secure for production. */
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return 'h_' + Math.abs(hash).toString(36);
}

function getStoredUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
}

function saveUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession(): User | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return null;
}

function saveSession(user: User | null): void {
  if (user) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_KEY);
  }
}

// ============================================================
// Public API
// ============================================================

/** Get current logged-in user, or null */
export function getCurrentUser(): User | null {
  return getSession();
}

/** Check if user is logged in */
export function isLoggedIn(): boolean {
  return getSession() !== null;
}

/** Email/password registration */
export function registerWithEmail(email: string, password: string, name: string): { ok: true; user: User } | { ok: false; error: string } {
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    return { ok: false, error: '请输入有效的邮箱地址' };
  }
  if (password.length < 6) {
    return { ok: false, error: '密码至少需要 6 位' };
  }
  if (!trimmedName) {
    return { ok: false, error: '请输入您的名字' };
  }

  const users = getStoredUsers();
  if (users.find((u) => u.email === trimmedEmail)) {
    return { ok: false, error: '该邮箱已注册，请直接登录' };
  }

  const newUser: StoredUser = {
    id: generateId(),
    email: trimmedEmail,
    name: trimmedName,
    avatar: null,
    provider: 'email',
    passwordHash: simpleHash(password),
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveUsers(users);

  const { passwordHash: _, ...user } = newUser;
  saveSession(user);
  return { ok: true, user };
}

/** Email/password login */
export function loginWithEmail(email: string, password: string): { ok: true; user: User } | { ok: false; error: string } {
  const trimmedEmail = email.trim().toLowerCase();

  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    return { ok: false, error: '请输入有效的邮箱地址' };
  }
  if (!password) {
    return { ok: false, error: '请输入密码' };
  }

  const users = getStoredUsers();
  const found = users.find((u) => u.email === trimmedEmail && u.provider === 'email');

  if (!found) {
    return { ok: false, error: '账号不存在，请先注册' };
  }
  if (found.passwordHash !== simpleHash(password)) {
    return { ok: false, error: '密码错误，请重试' };
  }

  const { passwordHash: _, ...user } = found;
  saveSession(user);
  return { ok: true, user };
}

/**
 * Google OAuth login (mock for MVP).
 *
 * In production, replace with:
 * - Firebase Auth: signInWithPopup(auth, googleProvider)
 * - Google Identity Services: google.accounts.id.initialize(...)
 * - Auth0: loginWithPopup({ connection: 'google-oauth2' })
 */
export function loginWithGoogle(): { ok: true; user: User } | { ok: false; error: string } {
  // MVP: Simulate Google login with a mock user.
  // In production, this would open a Google OAuth popup and return real user data.

  // Check if there's already a Google user stored (returning user)
  const users = getStoredUsers();
  const existingGoogle = users.find((u) => u.provider === 'google');

  if (existingGoogle) {
    const { passwordHash: _, ...user } = existingGoogle;
    saveSession(user);
    return { ok: true, user };
  }

  // Create new Google user (simulated)
  const mockGoogleUser: StoredUser = {
    id: generateId(),
    email: 'user@gmail.com',
    name: 'Google 用户',
    avatar: null,
    provider: 'google',
    passwordHash: '',
    createdAt: new Date().toISOString(),
  };

  users.push(mockGoogleUser);
  saveUsers(users);

  const { passwordHash: _, ...user } = mockGoogleUser;
  saveSession(user);
  return { ok: true, user };
}

/** Logout */
export function logout(): void {
  saveSession(null);
}

/** Get user display name (first char for avatar fallback) */
export function getUserInitial(user: User): string {
  return (user.name || user.email)[0].toUpperCase();
}
