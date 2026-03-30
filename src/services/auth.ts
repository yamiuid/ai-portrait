/**
 * Authentication Service — Supabase Auth
 *
 * Uses Supabase Auth for email/password and Google OAuth.
 * All functions are async.
 */

import { supabase } from '../lib/supabase';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  provider: 'email' | 'google';
  createdAt: string;
}

// ============================================================
// Helpers
// ============================================================

/** Map a Supabase auth user to our app User type */
function mapSupabaseUser(supaUser: { id: string; email?: string; user_metadata?: Record<string, unknown>; app_metadata?: Record<string, unknown>; created_at?: string }): User {
  const meta = supaUser.user_metadata || {};
  const provider = supaUser.app_metadata?.provider === 'google' ? 'google' : 'email';
  return {
    id: supaUser.id,
    email: supaUser.email || '',
    name: (meta.full_name as string) || (meta.name as string) || (supaUser.email?.split('@')[0] || ''),
    avatar: (meta.avatar_url as string) || null,
    provider: provider as 'email' | 'google',
    createdAt: supaUser.created_at || new Date().toISOString(),
  };
}

// ============================================================
// Public API
// ============================================================

/** Get current logged-in user, or null */
export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  return mapSupabaseUser(user);
}

/** Get current user synchronously from the cached session (may be stale) */
export function getCurrentUserSync(): User | null {
  // supabase.auth.getSession() is deprecated for sync use, but we
  // can read from the internal session store for initial render.
  // The auth state listener will correct this if needed.
  try {
    const raw = localStorage.getItem(`sb-${new URL(import.meta.env.VITE_SUPABASE_URL || '').hostname.split('.')[0]}-auth-token`);
    if (raw) {
      const parsed = JSON.parse(raw);
      const supaUser = parsed?.user;
      if (supaUser) return mapSupabaseUser(supaUser);
    }
  } catch { /* ignore */ }
  return null;
}

/** Check if user is logged in (sync, from cache) */
export function isLoggedIn(): boolean {
  return getCurrentUserSync() !== null;
}

/** Email/password registration */
export async function registerWithEmail(
  email: string,
  password: string,
  name: string,
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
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

  const { data, error } = await supabase.auth.signUp({
    email: trimmedEmail,
    password,
    options: {
      data: { full_name: trimmedName },
    },
  });

  if (error) {
    if (error.message.includes('already registered')) {
      return { ok: false, error: '该邮箱已注册，请直接登录' };
    }
    return { ok: false, error: error.message };
  }

  if (!data.user) {
    return { ok: false, error: '注册失败，请重试' };
  }

  return { ok: true, user: mapSupabaseUser(data.user) };
}

/** Email/password login */
export async function loginWithEmail(
  email: string,
  password: string,
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const trimmedEmail = email.trim().toLowerCase();

  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    return { ok: false, error: '请输入有效的邮箱地址' };
  }
  if (!password) {
    return { ok: false, error: '请输入密码' };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: trimmedEmail,
    password,
  });

  if (error) {
    if (error.message.includes('Invalid login credentials')) {
      return { ok: false, error: '邮箱或密码错误，请重试' };
    }
    return { ok: false, error: error.message };
  }

  if (!data.user) {
    return { ok: false, error: '登录失败，请重试' };
  }

  return { ok: true, user: mapSupabaseUser(data.user) };
}

/**
 * Google OAuth login.
 * Redirects to Google for auth, then back to the app.
 */
export async function loginWithGoogle(): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  // The browser will redirect to Google — no user returned here
  return { ok: true };
}

/** Logout */
export async function logout(): Promise<void> {
  await supabase.auth.signOut();
}

/** Subscribe to auth state changes */
export function onAuthStateChange(callback: (user: User | null) => void) {
  return supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      callback(mapSupabaseUser(session.user));
    } else {
      callback(null);
    }
  });
}

/** Get user display name (first char for avatar fallback) */
export function getUserInitial(user: User): string {
  return (user.name || user.email)[0].toUpperCase();
}
