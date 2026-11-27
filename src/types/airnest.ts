// ============================================================
// src/types/Taaji Hawa.ts
// Self-contained domain types for Taaji Hawa
// ============================================================

export enum AQICategory {
  Good = 'Good',
  Moderate = 'Moderate',
  UnhealthySensitive = 'Unhealthy for Sensitive Groups',
  Unhealthy = 'Unhealthy',
  VeryUnhealthy = 'Very Unhealthy',
  Hazardous = 'Hazardous',
}

export enum PollutantType {
  PM25 = 'PM2.5',
  PM10 = 'PM10',
  NO2 = 'NO2',
  O3 = 'O3',
}

export enum TransitMode {
  Metro = 'metro',
  ElectricBus = 'electric-bus',
  DieselBus = 'diesel-bus',
  Cycling = 'cycling',
  Walking = 'walking',
  EV = 'ev-car',
  GasCar = 'gas-car',
}

export enum Language {
  English = 'en',
  Hindi = 'hi',
  Arabic = 'ar',
  Spanish = 'es',
}

export enum AccessibilityMode {
  Standard = 'standard',
  HighContrast = 'high-contrast',
  ReducedMotion = 'reduced-motion',
}

export type ViewId = 'today' | 'indoor' | 'impact' | 'community';
export type BudgetTier = 'free' | 'low' | 'moderate';
export type HomeType = 'apartment' | 'townhouse' | 'detached' | 'multi-gen';
export type TransportOption = 'walking' | 'cycling' | 'metro' | 'bus' | 'carpool' | 'ev' | 'car';
export type DataSourceKind = 'open-meteo-live' | 'calculated-estimate' | 'illustrative-fallback';
export type ActionPeriod = 'morning' | 'afternoon' | 'evening' | 'night';
export type ActionCategory = 'outdoor' | 'ventilation' | 'indoor' | 'commute' | 'community';

export interface HouseholdProfile {
  locationName: string;
  neighborhood: string;
  latitude: number;
  longitude: number;
  householdSize: number;
  hasChildren: boolean;
  hasElderly: boolean;
  hasRespiratorySensitivity: boolean;
  homeType: HomeType;
  approxRoomSqM: number;
  outdoorPreference: 'morning' | 'midday' | 'evening' | 'flexible';
  budgetTier: BudgetTier;
  transportOptions: TransportOption[];
  onboardingCompleted: boolean;
}

export interface EnvironmentalSnapshot {
  locationName: string;
  neighborhood?: string;
  latitude: number;
  longitude: number;
  aqi: number;
  category: AQICategory;
  dominantPollutant: PollutantType;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  temperatureC: number;
  humidityPercent: number;
  windSpeedKmh: number;
  inversionRisk: boolean;
  hourlyAqiTrend: number[];
  dataSource: DataSourceKind;
  sourceLabel: string;
  fetchedAt: number;
  isFallback: boolean;
  limitationsNote: string;
}

export interface AssistantDecision {
  question: string;
  recommendation: string;
  reasoning: string;
  environmentalContext: string;
  expectedBenefit: string;
  costOrEffort: string;
  practicalAlternative: string;
  dataSourceAndFreshness: string;
  limitations: string;
  confidence: 'high' | 'moderate' | 'low';
  generatedBy: 'gemini' | 'deterministic-fallback';
  generatedAt: number;
}

export interface DailyActionTask {
  id: string;
  period: ActionPeriod;
  title: string;
  description: string;
  impactLabel: string;
  category: ActionCategory;
  completed: boolean;
  estimatedCo2SavedKg: number;
  estimatedExposureReductionPct: number;
}

export interface DailyActionPlanResponse {
  generatedAt: number;
  generatedBy: 'gemini' | 'deterministic-fallback';
  summary: string;
  optimalOutdoorWindow: string;
  tasks: DailyActionTask[];
  dataSourceNote: string;
}

export interface GeoLocationResult {
  id: number;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface IAQRoomConfig {
  roomId: string;
  roomName: string;
  areaSqMeters: number;
  ceilingHeightMeters: number;
  hasAirPurifier: boolean;
  purifierCadrM3H: number;
}

export interface CommunityPledge {
  id: string;
  title: string;
  description: string;
  category: 'carpool' | 'clean-heating' | 'dust-control' | 'vulnerable-check';
  impactPerPersonKg: number;
  currentParticipants: number;
  targetParticipants: number;
  userPledged: boolean;
}

export interface CommuteModeEstimate {
  mode: TransitMode;
  durationMinutes: number;
  estimatedExposureUg: number;
  carbonEmissionsKg: number;
  recommendation: string;
}

export interface HouseholdImpactMetrics {
  completedTasksCount: number;
  totalTasksCount: number;
  estimatedCo2SavedKg: number;
  estimatedVehicleKmAvoided: number;
  estimatedExposureReductionPct: number;
  provenanceNote: string;
}
