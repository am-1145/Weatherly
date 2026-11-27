// ============================================================
// src/context/types.ts
// Type definitions for Taaji Hawa Global AppContext
// ============================================================

import type {
  AccessibilityMode,
  AssistantDecision,
  CommunityPledge,
  DailyActionPlanResponse,
  EnvironmentalSnapshot,
  HouseholdImpactMetrics,
  HouseholdProfile,
  IAQRoomConfig,
  Language,
  ViewId,
} from '@/types';

export type AppTheme = 'light' | 'dark';

export interface AppContextValue {
  activeView: ViewId;
  setActiveView: (view: ViewId) => void;

  household: HouseholdProfile;
  updateHousehold: (updates: Partial<HouseholdProfile>) => void;
  isProfileModalOpen: boolean;
  setProfileModalOpen: (open: boolean) => void;

  environment: EnvironmentalSnapshot;
  isEnvLoading: boolean;
  refreshEnvironment: (overrideHousehold?: HouseholdProfile) => Promise<void>;

  dailyPlan: DailyActionPlanResponse;
  isPlanLoading: boolean;
  regenerateDailyPlan: (overrideHousehold?: HouseholdProfile, overrideEnv?: EnvironmentalSnapshot) => Promise<void>;
  toggleTaskCompleted: (taskId: string) => void;

  lastDecision: AssistantDecision | null;
  isAssistantLoading: boolean;
  assistantError: string | null;
  askAssistant: (question: string) => Promise<void>;

  rooms: IAQRoomConfig[];
  updateRoom: (roomId: string, updates: Partial<IAQRoomConfig>) => void;

  pledges: CommunityPledge[];
  togglePledge: (pledgeId: string) => void;

  commuteSwaps: number;
  setCommuteSwaps: (count: number) => void;
  impactMetrics: HouseholdImpactMetrics;

  language: Language;
  setLanguage: (lang: Language) => void;

  accessibilityMode: AccessibilityMode;
  setAccessibilityMode: (mode: AccessibilityMode) => void;

  theme: AppTheme;
  toggleTheme: () => void;
}
