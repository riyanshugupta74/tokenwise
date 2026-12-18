import { MODEL_PRICING } from '../data/pricing';
import { getPricingModels } from './database';
import type { LLMModel } from '../types';

const PRICING_CHECK_KEY = 'tokenwise_pricing_last_checked_v1';

export interface PricingStatus {
  models: LLMModel[];
  lastVerifiedDate: string;
  lastCheckedAt: string | null;
  source: 'supabase' | 'verified-registry';
  isStale: boolean;
  warning: string | null;
}

export function getPricingFreshness(models: LLMModel[]): {
  lastVerifiedDate: string;
  isStale: boolean;
} {
  const dates = models
    .map((m) => m.lastVerifiedDate)
    .filter(Boolean)
    .sort();
  const latest = dates[dates.length - 1] ?? '2026-12-16';
  const ageMs = Date.now() - new Date(latest).getTime();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  return {
    lastVerifiedDate: latest,
    isStale: Number.isFinite(ageMs) && ageMs > thirtyDaysMs,
  };
}

export function getCachedPricingStatus(): PricingStatus {
  const { lastVerifiedDate, isStale } = getPricingFreshness(MODEL_PRICING);
  let lastCheckedAt: string | null = null;
  try {
    lastCheckedAt = localStorage.getItem(PRICING_CHECK_KEY);
  } catch {
    // ignore
  }
  return {
    models: MODEL_PRICING,
    lastVerifiedDate,
    lastCheckedAt,
    source: 'verified-registry',
    isStale,
    warning: isStale
      ? 'Pricing data is over 30 days old. Verify against official provider pages.'
      : null,
  };
}

export async function refreshPricingCatalog(): Promise<PricingStatus> {
  const now = new Date().toISOString();
  try {
    localStorage.setItem(PRICING_CHECK_KEY, now);
  } catch {
    // ignore
  }

  const dbRes = await getPricingModels();
  if (dbRes.data && dbRes.data.length > 0) {
    const { lastVerifiedDate, isStale } = getPricingFreshness(MODEL_PRICING);
    return {
      models: MODEL_PRICING,
      lastVerifiedDate,
      lastCheckedAt: now,
      source: 'supabase',
      isStale,
      warning: null,
    };
  }

  const base = getCachedPricingStatus();
  return {
    ...base,
    lastCheckedAt: now,
    warning: dbRes.isConfigured && dbRes.error ? dbRes.error : base.warning,
  };
}
