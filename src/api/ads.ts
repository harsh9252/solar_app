/**
 * Ads API service (/ads/*) — Sponsored ad placements.
 *
 * Covers: active ads for a placement slot.
 *
 * Envelope: success => { success:true, data, meta }, failure => { success:false, error:{code, message, details} }
 * Also handles legacy shape { message, errors[] }.
 */

import { get } from './client';

export type AdSlot = 'home' | 'compare' | 'bid' | 'profile' | 'dashboard' | 'project';

export interface ActiveAd {
  id: string;
  placement: AdSlot;
  title: string;
  description: string;
  sponsor: string;
  imageUrl?: string;
  destinationUrl: string;
  expiryDate?: string;
  isActive: boolean;
  sponsored: boolean;
}

export interface AdsResponse {
  success: boolean;
  ads: ActiveAd[];
  error?: { code: string; message: string; details: unknown };
}

// === 1. GET /ads/active ===
// Public Active ads for a placement (?placement=/slot).

export function getActiveAds(
  placement: AdSlot,
): Promise<{
  success: boolean;
  ads: ActiveAd[];
  error?: { code: string; message: string; details: unknown };
}> {
  return get(`/ads/active?placement=${placement}`);
}

export type { AdSlot, ActiveAd, AdsResponse };
