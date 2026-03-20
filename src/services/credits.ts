/**
 * Credits System Service
 *
 * localStorage-based implementation for MVP.
 * Replace with real backend API calls when ready.
 *
 * Credits model:
 * - Anonymous users get 1 free trial generation
 * - Registered users get 5 free generations
 * - Each generation costs 1 credit
 * - Credits can be purchased via pricing plans
 * - Free users see watermarked images; paid downloads are clean
 */

import { isLoggedIn } from './auth';

const STORAGE_KEY = 'ai_portrait_credits';
const ANONYMOUS_FREE_CREDITS = 1; // Anonymous visitors get 1 trial generation
const REGISTERED_FREE_CREDITS = 5; // Registered users get 5 free generations
const COST_PER_GENERATION = 1; // 1 credit = 1 generation (4 images)

/** Get the appropriate free credits based on login status */
function getFreeCredits(): number {
  return isLoggedIn() ? REGISTERED_FREE_CREDITS : ANONYMOUS_FREE_CREDITS;
}

export interface UserCredits {
  total: number;
  used: number;
  isPro: boolean; // Active subscription
  proExpiresAt: string | null; // ISO date string
  createdAt: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  credits: number | null; // null = unlimited (subscription)
  period: string | null; // null = one-time, 'month' | 'year'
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
// Credits management (localStorage)
// ============================================================

function getStoredCredits(): UserCredits {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore parse errors
  }
  // First visit: initialize with free credits based on login status
  const initial: UserCredits = {
    total: getFreeCredits(),
    used: 0,
    isPro: false,
    proExpiresAt: null,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function saveCredits(credits: UserCredits): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(credits));
}

/** Get current credits state */
export function getCredits(): UserCredits {
  const credits = getStoredCredits();
  // Check if pro subscription has expired
  if (credits.isPro && credits.proExpiresAt) {
    if (new Date(credits.proExpiresAt) < new Date()) {
      credits.isPro = false;
      credits.proExpiresAt = null;
      saveCredits(credits);
    }
  }
  return credits;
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

/** Check if user has paid (pro or has purchased credits beyond free tier) */
export function isPaidUser(): boolean {
  const credits = getCredits();
  return credits.isPro || credits.total > getFreeCredits();
}

/** Consume 1 credit for a generation */
export function consumeCredit(): boolean {
  const credits = getCredits();
  if (credits.isPro) return true;
  if (credits.total - credits.used < COST_PER_GENERATION) return false;
  credits.used += COST_PER_GENERATION;
  saveCredits(credits);
  return true;
}

/**
 * Add credits after purchase (mock).
 * In production, this would be called after Stripe webhook confirms payment.
 */
export function addCredits(planId: string): void {
  const plan = PRICING_PLANS.find((p) => p.id === planId);
  if (!plan) return;

  const credits = getCredits();

  if (plan.period) {
    // Subscription
    credits.isPro = true;
    const now = new Date();
    if (plan.period === 'month') {
      now.setMonth(now.getMonth() + 1);
    } else {
      now.setFullYear(now.getFullYear() + 1);
    }
    credits.proExpiresAt = now.toISOString();
  } else if (plan.credits) {
    // One-time credit pack
    credits.total += plan.credits;
  }

  saveCredits(credits);
}

/** Check if this is a free-tier generation (should show watermark) */
export function shouldShowWatermark(): boolean {
  const credits = getCredits();
  // Pro users never see watermark
  if (credits.isPro) return false;
  // Users who purchased extra credits don't see watermark
  if (credits.total > getFreeCredits()) return false;
  // Free tier users see watermark
  return true;
}

/** Format price for display */
export function formatPrice(price: number): string {
  if (price === Math.floor(price)) return `${price}`;
  return price.toFixed(1);
}

/**
 * Upgrade credits from anonymous to registered user.
 * Called after successful login/registration.
 * Grants the difference between registered and anonymous free credits.
 */
export function upgradeToRegistered(): void {
  const credits = getCredits();
  // Only upgrade if user hasn't purchased anything extra
  if (credits.total <= ANONYMOUS_FREE_CREDITS && !credits.isPro) {
    credits.total = REGISTERED_FREE_CREDITS;
    saveCredits(credits);
  }
}

/**
 * Reset credits to anonymous level.
 * Called after logout.
 */
export function resetToAnonymous(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/** Cost per generation for display */
export { COST_PER_GENERATION, ANONYMOUS_FREE_CREDITS, REGISTERED_FREE_CREDITS };
