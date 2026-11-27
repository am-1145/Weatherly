// ============================================================
// src/lib/airQualityMath.ts
// Pure deterministic calculation helpers for Taaji Hawa
// ============================================================

import {
  AQICategory,
  TransitMode,
  type CommuteModeEstimate,
  type DailyActionTask,
  type HouseholdImpactMetrics,
} from '@/types';

const AVG_CAR_CO2_KG_PER_KM = 0.21;

function assertPositiveFinite(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number. Received: ${value}`);
  }
}

function assertNonNegativeFinite(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative finite number. Received: ${value}`);
  }
}

export function classifyAQI(aqi: number): AQICategory {
  assertNonNegativeFinite(aqi, 'aqi');
  if (aqi <= 50) return AQICategory.Good;
  if (aqi <= 100) return AQICategory.Moderate;
  if (aqi <= 150) return AQICategory.UnhealthySensitive;
  if (aqi <= 200) return AQICategory.Unhealthy;
  if (aqi <= 300) return AQICategory.VeryUnhealthy;
  return AQICategory.Hazardous;
}

export function getAQIColor(aqi: number): string {
  assertNonNegativeFinite(aqi, 'aqi');
  if (aqi <= 50) return '#0f766e';
  if (aqi <= 100) return '#b45309';
  if (aqi <= 150) return '#c2410c';
  if (aqi <= 200) return '#b91c1c';
  if (aqi <= 300) return '#7e22ce';
  return '#7f1d1d';
}

export function calculateRoomVolume(areaSqMeters: number, ceilingHeightMeters: number): number {
  assertPositiveFinite(areaSqMeters, 'areaSqMeters');
  assertPositiveFinite(ceilingHeightMeters, 'ceilingHeightMeters');
  return Math.round(areaSqMeters * ceilingHeightMeters * 10) / 10;
}

export function calculateRequiredCADR(volumeM3: number, targetAch = 4): number {
  assertPositiveFinite(volumeM3, 'volumeM3');
  assertPositiveFinite(targetAch, 'targetAch');
  return Math.ceil(volumeM3 * targetAch);
}

/**
 * First-order single-compartment particle decay clearance time (minutes).
 */
export function estimatePurificationTime(
  volumeM3: number,
  cadrM3H: number,
  targetReductionFraction = 0.8
): number {
  assertPositiveFinite(volumeM3, 'volumeM3');
  assertPositiveFinite(cadrM3H, 'cadrM3H');
  if (!Number.isFinite(targetReductionFraction) || targetReductionFraction <= 0 || targetReductionFraction >= 1) {
    throw new RangeError('targetReductionFraction must be strictly between 0 and 1.');
  }
  const hours = (-Math.log(1 - targetReductionFraction) * volumeM3) / cadrM3H;
  return Math.max(1, Math.round(hours * 60));
}

const MODE_PARAMS: Record<
  TransitMode,
  { speedKmh: number; breathingLMin: number; enclosureProtection: number; co2PerKm: number }
> = {
  [TransitMode.Metro]: { speedKmh: 34, breathingLMin: 9, enclosureProtection: 0.55, co2PerKm: 0.03 },
  [TransitMode.ElectricBus]: { speedKmh: 22, breathingLMin: 9, enclosureProtection: 0.45, co2PerKm: 0.04 },
  [TransitMode.EV]: { speedKmh: 28, breathingLMin: 8, enclosureProtection: 0.65, co2PerKm: 0.05 },
  [TransitMode.DieselBus]: { speedKmh: 20, breathingLMin: 10, enclosureProtection: 0.25, co2PerKm: 0.11 },
  [TransitMode.GasCar]: { speedKmh: 28, breathingLMin: 8, enclosureProtection: 0.6, co2PerKm: 0.21 },
  [TransitMode.Cycling]: { speedKmh: 15, breathingLMin: 28, enclosureProtection: 0.0, co2PerKm: 0 },
  [TransitMode.Walking]: { speedKmh: 5, breathingLMin: 18, enclosureProtection: 0.0, co2PerKm: 0 },
};

export function calculateCommuteMetrics(
  mode: TransitMode,
  distanceKm: number,
  aqi: number
): CommuteModeEstimate {
  assertPositiveFinite(distanceKm, 'distanceKm');
  assertNonNegativeFinite(aqi, 'aqi');

  const p = MODE_PARAMS[mode];
  const durationMinutes = Math.max(1, Math.round((distanceKm / p.speedKmh) * 60));
  const approxPm25UgM3 = Math.max(5, aqi * 0.45);
  const volumeInhaledM3 = (p.breathingLMin * durationMinutes) / 1000;
  const estimatedExposureUg = Math.round(volumeInhaledM3 * approxPm25UgM3 * (1 - p.enclosureProtection) * 10) / 10;
  const carbonEmissionsKg = Math.round(distanceKm * p.co2PerKm * 100) / 100;

  let recommendation = 'Reasonable option';
  if (aqi >= 150 && (mode === TransitMode.Cycling || mode === TransitMode.Walking)) {
    recommendation = 'High exertion exposure — prefer enclosed transit or N95';
  } else if (mode === TransitMode.Metro || mode === TransitMode.ElectricBus) {
    recommendation = 'Recommended low-emission, lower-exposure choice';
  } else if (mode === TransitMode.GasCar) {
    recommendation = 'High tailpipe emissions — consider carpooling or transit';
  }

  return {
    mode,
    durationMinutes,
    estimatedExposureUg,
    carbonEmissionsKg,
    recommendation,
  };
}

export function calculateCommunityOffset(participantCounts: Record<string, number>): {
  co2SavedKg: number;
  pm25AvertedGrams: number;
} {
  const weights: Record<string, { co2: number; pm25: number }> = {
    carpool: { co2: 2.4, pm25: 1.8 },
    'clean-heating': { co2: 3.1, pm25: 4.5 },
    'dust-control': { co2: 0.4, pm25: 3.2 },
    'vulnerable-check': { co2: 0.2, pm25: 0.5 },
  };

  let co2 = 0;
  let pm25 = 0;
  for (const [cat, count] of Object.entries(participantCounts)) {
    const safeCount = Number.isFinite(count) && count > 0 ? count : 0;
    const w = weights[cat] || { co2: 1, pm25: 1 };
    co2 += safeCount * w.co2;
    pm25 += safeCount * w.pm25;
  }

  return {
    co2SavedKg: Math.round(co2 * 10) / 10,
    pm25AvertedGrams: Math.round(pm25 * 10) / 10,
  };
}

export function calculateHouseholdImpact(
  tasks: DailyActionTask[],
  commuteSwapsCount: number,
  avgTripDistanceKm: number
): HouseholdImpactMetrics {
  assertNonNegativeFinite(commuteSwapsCount, 'commuteSwapsCount');
  assertNonNegativeFinite(avgTripDistanceKm, 'avgTripDistanceKm');

  const completed = tasks.filter((t) => t.completed);
  const taskCo2 = completed.reduce((sum, t) => sum + Math.max(0, t.estimatedCo2SavedKg), 0);
  const commuteKmAvoided = commuteSwapsCount * avgTripDistanceKm;
  const commuteCo2 = commuteKmAvoided * AVG_CAR_CO2_KG_PER_KM;

  const totalCo2 = Math.round((taskCo2 + commuteCo2) * 10) / 10;
  const rawExposureReduction = completed.reduce((sum, t) => sum + Math.max(0, t.estimatedExposureReductionPct), 0);

  return {
    completedTasksCount: completed.length,
    totalTasksCount: tasks.length,
    estimatedCo2SavedKg: totalCo2,
    estimatedVehicleKmAvoided: Math.round(commuteKmAvoided * 10) / 10,
    estimatedExposureReductionPct: Math.min(75, Math.round(rawExposureReduction)),
    provenanceNote:
      'Calculated estimate using EPA average passenger-vehicle emission factors (0.21 kg CO2/km) and task-level exposure heuristics—not a direct physical measurement.',
  };
}
