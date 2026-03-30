/**
 * Credits System Service
 *
 * Hybrid approach:
 * - Anonymous users: localStorage (1 free trial)
 * - Logged-in users: Supabase database (5 free credits)
 *
 * Credits model:
 * - Anonymous users get 1 free trial generation
 * - Registered users get 5 free generations
 * - Each generation costs 1 credit
 * - Credits can be purchased via pricing plans
 * - Free users see watermarked images; paid downloads are clean
 */

import { supabase } from '../lib/supabase';
import { isLoggedIn } from './auth';

const LOCAL_STORAGE_KEY = 'ai_portrait_credits';
const ANONYMOUS_FREE_CREDITS = 1;
const REGISTERED_FREE_CREDITS = 5;
const COST_PER_GENERATION = 1;

// ============================================================
// Types
// ============================================================

export interface UserCredits {
  total: number;
  used: number;
  isPro: boolean;
  proExpiresAt: string | null;
  createdAt: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  credits: number | null;
  period: string | null;
  popular: boolean;
  features: string[];
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'plan_single',
    name: '单次购买',
    price: 9.9,
    currency: 'CNY',
    credits: 1,
    period: null,
    popular: false,
    features: [
      '1 次生成（4 张方案图）',
      '无水印高清下载',
      '全部 8 种模板',
    ],
  },
  {
    id: 'plan_basic',
    name: '基础包',
    price: 29.9,
    currency: 'CNY',
    credits: 5,
    period: null,
    popular: true,
    features: [
      '5 次生成（20 张方案图）',
      '无水印高清下载',
      '全部 8 种模板',
      '30 天有效期',
    ],
  },
  {
    id: 'plan_monthly',
    name: '高级月卡',
    price: 49.9,
    currency: 'CNY',
    credits: null,
    period: 'month',
    popular: false,
    features: [
      '不限生成次数',
      '无水印高清下载',
      '全部 8 种模板',
      '优先生成队列',
    ],
  },
  {
    id: 'plan_yearly',
    name: '年卡',
    price: 299,
    currency: 'CNY',
    credits: null,
    period: 'year',
    popular: false,
    features: [
      '不限生成次数',
      '无水印高清下载',
      '全部 8 种模板',
      '优先生成队列',
      '月均仅 24.9 元',
    ],
  },
];

// ============================================================
// Local credits (anonymous users)
// ============================================================

function getLocalCredits(): UserCredits {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  const initial: UserCredits = {
    total: ANONYMOUS_FREE_CREDITS,
    used: 0,
    isPro: false,
    proExpiresAt: null,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function saveLocalCredits(credits: UserCredits): void {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(credits));
}

// ============================================================
// Supabase credits (logged-in users)
// ============================================================

/** Ensure a credits row exists for the current user */
export async function ensureUserCredits(userId: string): Promise<void> {
  const { data } = await supabase
    .from('user_credits')
    .select('user_id')
    .eq('user_id', userId)
    .single();

  if (!data) {
    await supabase.from('user_credits').insert({
      user_id: userId,
      total: REGISTERED_FREE_CREDITS,
      used: 0,
      is_pro: false,
      pro_expires_at: null,
    });
  }
}

/** Fetch credits from Supabase for the current user */
async function getSupabaseCredits(userId: string): Promise<UserCredits | null> {
  const { data, error } = await supabase
    .from('user_credits')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error || !data) return null;

  const credits: UserCredits = {
    total: data.total,
    used: data.used,
    isPro: data.is_pro,
    proExpiresAt: data.pro_expires_at,
    createdAt: data.created_at,
  };

  // Check pro expiry
  if (credits.isPro && credits.proExpiresAt) {
    if (new Date(credits.proExpiresAt) < new Date()) {
      credits.isPro = false;
      credits.proExpiresAt = null;
      await supabase
        .from('user_credits')
        .update({ is_pro: false, pro_expires_at: null })
        .eq('user_id', userId);
    }
  }

  return credits;
}

async function saveSupabaseCredits(userId: string, credits: UserCredits): Promise<void> {
  await supabase
    .from('user_credits')
    .update({
      total: credits.total,
      used: credits.used,
      is_pro: credits.isPro,
      pro_expires_at: credits.proExpiresAt,
    })
    .eq('user_id', userId);
}

// ============================================================
// Unified sync API (reads from cache/localStorage)
// For components that need synchronous access
// ============================================================

// In-memory cache of the logged-in user's credits
let cachedCredits: UserCredits | null = null;
let cachedUserId: string | null = null;

/** Update the in-memory credits cache (called after async fetch) */
export function setCachedCredits(userId: string | null, credits: UserCredits | null): void {
  cachedUserId = userId;
  cachedCredits = credits;
}

/** Get credits synchronously (from cache for logged-in, localStorage for anonymous) */
export function getCredits(): UserCredits {
  if (isLoggedIn() && cachedCredits) {
    return { ...cachedCredits };
  }
  return getLocalCredits();
}

/** Get remaining available generations */
export function getRemainingCredits(): number {
  const credits = getCredits();
  if (credits.isPro) return Infinity;
  return Math.max(0, credits.total - credits.used);
}

/** Check if user can generate */
export function canGenerate(): boolean {
  return getRemainingCredits() > 0;
}

/** Check if user has paid */
export function isPaidUser(): boolean {
  const credits = getCredits();
  const freeCredits = isLoggedIn() ? REGISTERED_FREE_CREDITS : ANONYMOUS_FREE_CREDITS;
  return credits.isPro || credits.total > freeCredits;
}

/** Check if should show watermark */
export function shouldShowWatermark(): boolean {
  const credits = getCredits();
  if (credits.isPro) return false;
  const freeCredits = isLoggedIn() ? REGISTERED_FREE_CREDITS : ANONYMOUS_FREE_CREDITS;
  if (credits.total > freeCredits) return false;
  return true;
}

/** Consume 1 credit (sync for anonymous, updates cache for logged-in) */
export function consumeCredit(): boolean {
  const credits = getCredits();
  if (credits.isPro) return true;
  if (credits.total - credits.used < COST_PER_GENERATION) return false;
  credits.used += COST_PER_GENERATION;

  if (isLoggedIn() && cachedUserId) {
    cachedCredits = credits;
    // Fire-and-forget DB update
    saveSupabaseCredits(cachedUserId, credits).catch(console.error);
  } else {
    saveLocalCredits(credits);
  }
  return true;
}

/** Add credits after purchase */
export function addCredits(planId: string): void {
  const plan = PRICING_PLANS.find((p) => p.id === planId);
  if (!plan) return;

  const credits = getCredits();

  if (plan.period) {
    credits.isPro = true;
    const now = new Date();
    if (plan.period === 'month') {
      now.setMonth(now.getMonth() + 1);
    } else {
      now.setFullYear(now.getFullYear() + 1);
    }
    credits.proExpiresAt = now.toISOString();
  } else if (plan.credits) {
    credits.total += plan.credits;
  }

  if (isLoggedIn() && cachedUserId) {
    cachedCredits = credits;
    saveSupabaseCredits(cachedUserId, credits).catch(console.error);
  } else {
    saveLocalCredits(credits);
  }
}

// ============================================================
// Async operations for auth transitions
// ============================================================

/** Fetch and cache credits for a logged-in user */
export async function fetchAndCacheCredits(userId: string): Promise<UserCredits> {
  await ensureUserCredits(userId);
  const credits = await getSupabaseCredits(userId);
  const result = credits || {
    total: REGISTERED_FREE_CREDITS,
    used: 0,
    isPro: false,
    proExpiresAt: null,
    createdAt: new Date().toISOString(),
  };
  setCachedCredits(userId, result);
  return result;
}

/** Clear cache on logout */
export function resetToAnonymous(): void {
  setCachedCredits(null, null);
  localStorage.removeItem(LOCAL_STORAGE_KEY);
}

/** Format price for display */
export function formatPrice(price: number): string {
  if (price === Math.floor(price)) return `${price}`;
  return price.toFixed(1);
}

export { COST_PER_GENERATION, ANONYMOUS_FREE_CREDITS, REGISTERED_FREE_CREDITS };
