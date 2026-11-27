// ============================================================
// src/context/AppContext.tsx
// Global state provider for Taaji Hawa (100% Frontend-Only)
// ============================================================
/* oxlint-disable react/only-export-components */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  AccessibilityMode,
  AQICategory,
  Language,
  PollutantType,
  type AssistantDecision,
  type CommunityPledge,
  type DailyActionPlanResponse,
  type EnvironmentalSnapshot,
  type HouseholdProfile,
  type IAQRoomConfig,
  type ViewId,
} from '@/types';
import { calculateHouseholdImpact } from '@/lib/airQualityMath';
import { airQualityClient } from '@/services/airQualityClient';
import { aiAssistantClient, buildDeterministicDailyPlan } from '@/services/aiAssistantClient';
import { storageService } from '@/services/storageService';
import type { AppContextValue, AppTheme } from './types';

function createInitialEnvironment(household: HouseholdProfile): EnvironmentalSnapshot {
  return {
    locationName: household.locationName,
    neighborhood: household.neighborhood,
    latitude: household.latitude,
    longitude: household.longitude,
    aqi: 148,
    category: AQICategory.UnhealthySensitive,
    dominantPollutant: PollutantType.PM25,
    pm25: 54.8,
    pm10: 96.0,
    no2: 42.0,
    o3: 34.0,
    temperatureC: 8.5,
    humidityPercent: 68,
    windSpeedKmh: 4.5,
    inversionRisk: true,
    hourlyAqiTrend: [162, 168, 155, 134, 122, 138, 148],
    dataSource: 'illustrative-fallback',
    sourceLabel: 'Illustrative Winter Baseline (Syncing Live Feed…)',
    fetchedAt: Date.now(),
    isFallback: true,
    limitationsNote:
      'Showing an illustrative winter smog baseline until the live Open-Meteo air-quality feed completes.',
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppContextProvider({ children }: { children: ReactNode }) {
  const [activeView, setActiveView] = useState<ViewId>('today');
  const [household, setHousehold] = useState<HouseholdProfile>(() => storageService.getHousehold());
  const [isProfileModalOpen, setProfileModalOpen] = useState<boolean>(false);

  const [environment, setEnvironment] = useState<EnvironmentalSnapshot>(() =>
    createInitialEnvironment(storageService.getHousehold())
  );
  const [isEnvLoading, setIsEnvLoading] = useState<boolean>(false);

  const [dailyPlan, setDailyPlan] = useState<DailyActionPlanResponse>(() => {
    const saved = storageService.getDailyPlan();
    if (saved && Array.isArray(saved.tasks) && saved.tasks.length > 0) return saved;
    const h = storageService.getHousehold();
    return buildDeterministicDailyPlan(h, createInitialEnvironment(h));
  });
  const [isPlanLoading, setIsPlanLoading] = useState<boolean>(false);

  const [lastDecision, setLastDecision] = useState<AssistantDecision | null>(() =>
    storageService.getLastDecision()
  );
  const [isAssistantLoading, setIsAssistantLoading] = useState<boolean>(false);
  const [assistantError, setAssistantError] = useState<string | null>(null);

  const [rooms, setRooms] = useState<IAQRoomConfig[]>(() => storageService.getRooms());
  const [pledges, setPledges] = useState<CommunityPledge[]>(() => storageService.getPledges());
  const [commuteSwaps, setCommuteSwapsState] = useState<number>(() => storageService.getCommuteSwaps());

  const [language, setLanguageState] = useState<Language>(Language.English);
  const [accessibilityMode, setAccessibilityMode] = useState<AccessibilityMode>(AccessibilityMode.Standard);
  const [theme, setThemeState] = useState<AppTheme>(() => storageService.getTheme());

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      storageService.saveTheme(theme);
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('dir', lang === Language.Arabic ? 'rtl' : 'ltr');
      document.documentElement.setAttribute('lang', lang);
    }
  }, []);

  const refreshEnvironment = useCallback(
    async (overrideHousehold?: HouseholdProfile) => {
      const target = overrideHousehold || household;
      setIsEnvLoading(true);
      try {
        const snap = await airQualityClient.fetchAirQuality(
          target.latitude,
          target.longitude,
          target.locationName,
          target.neighborhood
        );
        setEnvironment(snap);
      } finally {
        setIsEnvLoading(false);
      }
    },
    [household]
  );

  useEffect(() => {
    void refreshEnvironment(household);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateHousehold = useCallback((updates: Partial<HouseholdProfile>) => {
    setHousehold((prev) => {
      const next = { ...prev, ...updates };
      storageService.saveHousehold(next);
      return next;
    });
  }, []);

  const regenerateDailyPlan = useCallback(
    async (overrideHousehold?: HouseholdProfile, overrideEnv?: EnvironmentalSnapshot) => {
      const targetHousehold = overrideHousehold || household;
      const targetEnv = overrideEnv || environment;
      setIsPlanLoading(true);
      try {
        const plan = await aiAssistantClient.generateDailyPlan(targetHousehold, targetEnv, language);
        setDailyPlan(plan);
        storageService.saveDailyPlan(plan);
      } finally {
        setIsPlanLoading(false);
      }
    },
    [household, environment, language]
  );

  const toggleTaskCompleted = useCallback((taskId: string) => {
    setDailyPlan((prev) => {
      const next: DailyActionPlanResponse = {
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
      };
      storageService.saveDailyPlan(next);
      return next;
    });
  }, []);

  const askAssistant = useCallback(
    async (question: string) => {
      setIsAssistantLoading(true);
      setAssistantError(null);
      try {
        const decision = await aiAssistantClient.askAssistant(question, household, environment, language);
        setLastDecision(decision);
        storageService.saveLastDecision(decision);
      } catch (err) {
        setAssistantError(err instanceof Error ? err.message : 'Unable to generate guidance right now.');
      } finally {
        setIsAssistantLoading(false);
      }
    },
    [household, environment, language]
  );

  const updateRoom = useCallback((roomId: string, updates: Partial<IAQRoomConfig>) => {
    setRooms((prev) => {
      const next = prev.map((r) => (r.roomId === roomId ? { ...r, ...updates } : r));
      storageService.saveRooms(next);
      return next;
    });
  }, []);

  const togglePledge = useCallback((pledgeId: string) => {
    setPledges((prev) => {
      const next = prev.map((p) => {
        if (p.id === pledgeId) {
          const userPledged = !p.userPledged;
          return {
            ...p,
            userPledged,
            currentParticipants: userPledged ? p.currentParticipants + 1 : Math.max(0, p.currentParticipants - 1),
          };
        }
        return p;
      });
      storageService.savePledges(next);
      return next;
    });
  }, []);

  const setCommuteSwaps = useCallback((count: number) => {
    const safe = Math.max(0, Math.min(30, Math.round(count)));
    setCommuteSwapsState(safe);
    storageService.saveCommuteSwaps(safe);
  }, []);

  const impactMetrics = useMemo(
    () => calculateHouseholdImpact(dailyPlan.tasks, commuteSwaps, 8.5),
    [dailyPlan.tasks, commuteSwaps]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      activeView,
      setActiveView,
      household,
      updateHousehold,
      isProfileModalOpen,
      setProfileModalOpen,
      environment,
      isEnvLoading,
      refreshEnvironment,
      dailyPlan,
      isPlanLoading,
      regenerateDailyPlan,
      toggleTaskCompleted,
      lastDecision,
      isAssistantLoading,
      assistantError,
      askAssistant,
      rooms,
      updateRoom,
      pledges,
      togglePledge,
      commuteSwaps,
      setCommuteSwaps,
      impactMetrics,
      language,
      setLanguage,
      accessibilityMode,
      setAccessibilityMode,
      theme,
      toggleTheme,
    }),
    [
      activeView,
      household,
      updateHousehold,
      isProfileModalOpen,
      environment,
      isEnvLoading,
      refreshEnvironment,
      dailyPlan,
      isPlanLoading,
      regenerateDailyPlan,
      toggleTaskCompleted,
      lastDecision,
      isAssistantLoading,
      assistantError,
      askAssistant,
      rooms,
      updateRoom,
      pledges,
      togglePledge,
      commuteSwaps,
      setCommuteSwaps,
      impactMetrics,
      language,
      setLanguage,
      accessibilityMode,
      theme,
      toggleTheme,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used within AppContextProvider');
  }
  return ctx;
}
