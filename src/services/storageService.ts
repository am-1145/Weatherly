// ============================================================
// src/services/storageService.ts
// Offline-first browser persistence with safeParse<T>()
// ============================================================

import { DEFAULT_HOUSEHOLD, DEFAULT_PLEDGES, DEFAULT_ROOMS } from '@/lib/defaults';
import type {
  AssistantDecision,
  CommunityPledge,
  DailyActionPlanResponse,
  HouseholdProfile,
  IAQRoomConfig,
} from '@/types';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const STORAGE_KEYS = {
  HOUSEHOLD: 'Taaji Hawa_household_v1',
  DAILY_PLAN: 'Taaji Hawa_daily_plan_v1',
  LAST_DECISION: 'Taaji Hawa_last_decision_v1',
  ROOMS: 'Taaji Hawa_rooms_v1',
  PLEDGES: 'Taaji Hawa_pledges_v1',
  COMMUTE_SWAPS: 'Taaji Hawa_commute_swaps_v1',
  THEME: 'Taaji Hawa_theme_v1',
} as const;

export const storageService = {
  getHousehold(): HouseholdProfile {
    if (typeof window === 'undefined') return DEFAULT_HOUSEHOLD;
    return safeParse<HouseholdProfile>(localStorage.getItem(STORAGE_KEYS.HOUSEHOLD), DEFAULT_HOUSEHOLD);
  },

  saveHousehold(profile: HouseholdProfile): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.HOUSEHOLD, JSON.stringify(profile));
    } catch {
      // Ignored in restricted storage contexts
    }
  },

  getDailyPlan(): DailyActionPlanResponse | null {
    if (typeof window === 'undefined') return null;
    return safeParse<DailyActionPlanResponse | null>(localStorage.getItem(STORAGE_KEYS.DAILY_PLAN), null);
  },

  saveDailyPlan(plan: DailyActionPlanResponse): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.DAILY_PLAN, JSON.stringify(plan));
    } catch {
      // Ignored
    }
  },

  getLastDecision(): AssistantDecision | null {
    if (typeof window === 'undefined') return null;
    return safeParse<AssistantDecision | null>(localStorage.getItem(STORAGE_KEYS.LAST_DECISION), null);
  },

  saveLastDecision(decision: AssistantDecision): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.LAST_DECISION, JSON.stringify(decision));
    } catch {
      // Ignored
    }
  },

  getRooms(): IAQRoomConfig[] {
    if (typeof window === 'undefined') return DEFAULT_ROOMS;
    return safeParse<IAQRoomConfig[]>(localStorage.getItem(STORAGE_KEYS.ROOMS), DEFAULT_ROOMS);
  },

  saveRooms(rooms: IAQRoomConfig[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(rooms));
    } catch {
      // Ignored
    }
  },

  getPledges(): CommunityPledge[] {
    if (typeof window === 'undefined') return DEFAULT_PLEDGES;
    return safeParse<CommunityPledge[]>(localStorage.getItem(STORAGE_KEYS.PLEDGES), DEFAULT_PLEDGES);
  },

  savePledges(pledges: CommunityPledge[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.PLEDGES, JSON.stringify(pledges));
    } catch {
      // Ignored
    }
  },

  getCommuteSwaps(): number {
    if (typeof window === 'undefined') return 2;
    return safeParse<number>(localStorage.getItem(STORAGE_KEYS.COMMUTE_SWAPS), 2);
  },

  saveCommuteSwaps(count: number): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.COMMUTE_SWAPS, JSON.stringify(count));
    } catch {
      // Ignored
    }
  },

  getTheme(): 'light' | 'dark' {
    if (typeof window === 'undefined') return 'light';
    const raw = localStorage.getItem(STORAGE_KEYS.THEME);
    return raw === 'dark' ? 'dark' : 'light';
  },

  saveTheme(theme: 'light' | 'dark'): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // Ignored
    }
  },
};
