// ============================================================
// src/services/apiService.ts
// Frontend API client communicating with AirNest Express backend
// ============================================================

import type {
  AssistantDecision,
  DailyActionPlanResponse,
  EnvironmentalSnapshot,
  GeoLocationResult,
  HouseholdProfile,
  Language,
} from '@/types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string) || '';

export const apiService = {
  async fetchHealth(): Promise<{ status: string; product?: string; uptime: number }> {
    const res = await fetch(`${API_BASE}/api/health`);
    if (!res.ok) {
      throw new Error(`Health check failed with status ${res.status}`);
    }
    return (await res.json()) as { status: string; product?: string; uptime: number };
  },

  async searchLocations(query: string): Promise<{ results: GeoLocationResult[]; isFallback: boolean }> {
    const res = await fetch(`${API_BASE}/api/geocode?q=${encodeURIComponent(query)}`);
    if (!res.ok) {
      throw new Error(`Location search failed (${res.status})`);
    }
    return (await res.json()) as { results: GeoLocationResult[]; isFallback: boolean };
  },

  async fetchAirQuality(
    latitude: number,
    longitude: number,
    name: string,
    neighborhood?: string
  ): Promise<EnvironmentalSnapshot> {
    const params = new URLSearchParams({
      lat: String(latitude),
      lon: String(longitude),
      name,
    });
    if (neighborhood) params.set('neighborhood', neighborhood);

    const res = await fetch(`${API_BASE}/api/air-quality?${params.toString()}`);
    if (!res.ok) {
      throw new Error(`Air quality request failed (${res.status})`);
    }
    return (await res.json()) as EnvironmentalSnapshot;
  },

  async askAssistant(
    question: string,
    household: HouseholdProfile,
    environment: EnvironmentalSnapshot,
    language: Language
  ): Promise<AssistantDecision> {
    const res = await fetch(`${API_BASE}/api/assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, household, environment, language }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({ error: 'Network error' }))) as { error?: string };
      throw new Error(err.error || `Assistant request failed (${res.status})`);
    }
    return (await res.json()) as AssistantDecision;
  },

  async generateDailyPlan(
    household: HouseholdProfile,
    environment: EnvironmentalSnapshot,
    language: Language
  ): Promise<DailyActionPlanResponse> {
    const res = await fetch(`${API_BASE}/api/daily-plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ household, environment, language }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({ error: 'Network error' }))) as { error?: string };
      throw new Error(err.error || `Daily plan request failed (${res.status})`);
    }
    return (await res.json()) as DailyActionPlanResponse;
  },

  async generateEmergencyAdvisory(environment: EnvironmentalSnapshot, language: Language): Promise<string> {
    const res = await fetch(`${API_BASE}/api/emergency-advisory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ environment, language }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({ error: 'Network error' }))) as { error?: string };
      throw new Error(err.error || `Advisory request failed (${res.status})`);
    }
    const data = (await res.json()) as { advisory: string };
    return data.advisory;
  },
};
