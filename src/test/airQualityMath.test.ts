// ============================================================
// src/test/airQualityMath.test.ts
// Unit tests for Taaji Hawa pure deterministic mathematical calculations
// ============================================================

import { describe, it, expect } from 'vitest';
import {
  classifyAQI,
  getAQIColor,
  calculateRoomVolume,
  calculateRequiredCADR,
  estimatePurificationTime,
  calculateCommuteMetrics,
  calculateCommunityOffset,
  calculateHouseholdImpact,
} from '@/lib/airQualityMath';
import { AQICategory, TransitMode, type DailyActionTask } from '@/types';

describe('classifyAQI & getAQIColor', () => {
  it('correctly maps AQI values to EPA categories', () => {
    expect(classifyAQI(25)).toBe(AQICategory.Good);
    expect(classifyAQI(75)).toBe(AQICategory.Moderate);
    expect(classifyAQI(125)).toBe(AQICategory.UnhealthySensitive);
    expect(classifyAQI(175)).toBe(AQICategory.Unhealthy);
    expect(classifyAQI(250)).toBe(AQICategory.VeryUnhealthy);
    expect(classifyAQI(420)).toBe(AQICategory.Hazardous);
  });

  it('throws RangeError for negative or non-finite AQI values', () => {
    expect(() => classifyAQI(-5)).toThrow(RangeError);
    expect(() => classifyAQI(NaN)).toThrow(RangeError);
  });

  it('returns valid design token color hexes for AQI ranges', () => {
    expect(getAQIColor(40)).toBe('#0f766e');
    expect(getAQIColor(80)).toBe('#b45309');
    expect(getAQIColor(130)).toBe('#c2410c');
    expect(getAQIColor(190)).toBe('#b91c1c');
    expect(getAQIColor(280)).toBe('#7e22ce');
    expect(getAQIColor(350)).toBe('#7f1d1d');
  });
});

describe('CADR & Room Mass Balance', () => {
  it('calculates room volume correctly', () => {
    expect(calculateRoomVolume(20, 2.8)).toBe(56);
    expect(calculateRoomVolume(15, 3.0)).toBe(45);
  });

  it('throws RangeError for non-positive dimensions', () => {
    expect(() => calculateRoomVolume(0, 2.5)).toThrow(RangeError);
    expect(() => calculateRoomVolume(20, -1)).toThrow(RangeError);
  });

  it('calculates required CADR for 4 Air Changes per Hour (ACH)', () => {
    expect(calculateRequiredCADR(56, 4)).toBe(224);
    expect(calculateRequiredCADR(45, 4)).toBe(180);
  });

  it('estimates single-compartment first-order 80% particle clearance time', () => {
    // V = 50 m³, CADR = 250 m³/h, 80% reduction: hours = -ln(0.2) * 50 / 250 ≈ 0.3218 hr ≈ 19 min
    const mins = estimatePurificationTime(50, 250, 0.8);
    expect(mins).toBe(19);
  });

  it('throws RangeError for invalid clearance reduction fractions', () => {
    expect(() => estimatePurificationTime(50, 250, 1.0)).toThrow(RangeError);
    expect(() => estimatePurificationTime(50, 250, 0)).toThrow(RangeError);
  });
});

describe('calculateCommuteMetrics', () => {
  it('evaluates metro vs car vs cycling under moderate and hazardous smog', () => {
    const metro = calculateCommuteMetrics(TransitMode.Metro, 10, 80);
    expect(metro.durationMinutes).toBeGreaterThan(0);
    expect(metro.carbonEmissionsKg).toBeLessThan(0.5);
    expect(metro.recommendation).toContain('low-emission');

    const cyclingHazard = calculateCommuteMetrics(TransitMode.Cycling, 10, 180);
    expect(cyclingHazard.carbonEmissionsKg).toBe(0);
    expect(cyclingHazard.recommendation).toContain('High exertion');

    const gasCar = calculateCommuteMetrics(TransitMode.GasCar, 10, 80);
    expect(gasCar.carbonEmissionsKg).toBe(2.1);
  });
});

describe('calculateCommunityOffset', () => {
  it('tallies collective neighborhood CO2 and PM2.5 savings', () => {
    const counts = { carpool: 10, 'clean-heating': 5 };
    const offset = calculateCommunityOffset(counts);
    // carpool: 10 * 2.4 = 24 CO2, 10 * 1.8 = 18 PM2.5
    // clean-heating: 5 * 3.1 = 15.5 CO2, 5 * 4.5 = 22.5 PM2.5
    expect(offset.co2SavedKg).toBe(39.5);
    expect(offset.pm25AvertedGrams).toBe(40.5);
  });
});

describe('calculateHouseholdImpact', () => {
  const sampleTasks: DailyActionTask[] = [
    {
      id: 't1',
      period: 'morning',
      title: 'Metro commute',
      description: 'Transit swap',
      impactLabel: '1.8 kg CO2',
      category: 'commute',
      completed: true,
      estimatedCo2SavedKg: 1.8,
      estimatedExposureReductionPct: 15,
    },
    {
      id: 't2',
      period: 'evening',
      title: 'Lid cooking',
      description: 'Exhaust active',
      impactLabel: '0.4 kg CO2',
      category: 'indoor',
      completed: true,
      estimatedCo2SavedKg: 0.4,
      estimatedExposureReductionPct: 20,
    },
    {
      id: 't3',
      period: 'night',
      title: 'Damp dusting',
      description: 'Wet wipe surfaces',
      impactLabel: 'Clean air',
      category: 'indoor',
      completed: false,
      estimatedCo2SavedKg: 0,
      estimatedExposureReductionPct: 10,
    },
  ];

  it('computes completed counts, avoided CO2, and vehicle km', () => {
    const impact = calculateHouseholdImpact(sampleTasks, 3, 10);
    expect(impact.completedTasksCount).toBe(2);
    expect(impact.totalTasksCount).toBe(3);
    expect(impact.estimatedVehicleKmAvoided).toBe(30);
    // 2.2 from tasks + (30 * 0.21 = 6.3) = 8.5
    expect(impact.estimatedCo2SavedKg).toBe(8.5);
    expect(impact.estimatedExposureReductionPct).toBe(35);
    expect(impact.provenanceNote).toContain('Calculated estimate');
  });

  it('rejects negative commute inputs', () => {
    expect(() => calculateHouseholdImpact(sampleTasks, -1, 10)).toThrow(RangeError);
  });
});

