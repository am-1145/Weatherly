// ============================================================
// src/components/Impact/ImpactView.tsx
// Household Impact Progress, Commute Trade-offs & Honest Data Labels
// ============================================================

import { memo, useMemo, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { calculateCommuteMetrics } from '@/lib/airQualityMath';
import { TransitMode } from '@/types';

const COMMUTE_MODES: Array<{ mode: TransitMode; label: string }> = [
  { mode: TransitMode.Metro, label: 'Metro / Rail' },
  { mode: TransitMode.ElectricBus, label: 'Electric Bus' },
  { mode: TransitMode.EV, label: 'Electric Car' },
  { mode: TransitMode.DieselBus, label: 'Diesel Bus' },
  { mode: TransitMode.GasCar, label: 'Gasoline Car' },
  { mode: TransitMode.Cycling, label: 'Cycling' },
  { mode: TransitMode.Walking, label: 'Walking' },
];

export const ImpactView = memo(function ImpactView() {
  const { environment, commuteSwaps, setCommuteSwaps, impactMetrics } = useAppContext();
  const [tripKm, setTripKm] = useState(8);

  const commuteRows = useMemo(
    () =>
      COMMUTE_MODES.map((m) => ({
        ...m,
        metrics: calculateCommuteMetrics(m.mode, tripKm, environment.aqi),
      })),
    [tripKm, environment.aqi]
  );

  const simulatedMonthlyCo2Kg = useMemo(
    () => Math.round(commuteSwaps * 4 * tripKm * 0.21 * 10) / 10,
    [commuteSwaps, tripKm]
  );

  return (
    <div className="space-y-8">
      {/* 1. Impact Summary with Clear Provenance Labels */}
      <section aria-label="Household environmental impact summary" className="an-card p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-[var(--an-ink)]">Impact &amp; Low-Emission Routine</h2>
          <p className="text-sm text-[var(--an-ink-muted)] mt-1">
            Understand how your daily choices reduce emissions and personal particulate exposure.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="an-card-soft p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--an-surface)] border border-[var(--an-border)] text-[var(--an-ink-muted)]">
              Calculated Estimate
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--an-ink)] mt-2">
              {impactMetrics.estimatedCo2SavedKg} kg CO2
            </div>
            <p className="text-xs text-[var(--an-ink-muted)] mt-1">
              From {impactMetrics.completedTasksCount} completed tasks &amp; {commuteSwaps} trip swaps
            </p>
          </div>

          <div className="an-card-soft p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--an-surface)] border border-[var(--an-border)] text-[var(--an-ink-muted)]">
              Calculated Estimate
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--an-ink)] mt-2">
              {impactMetrics.estimatedVehicleKmAvoided} km
            </div>
            <p className="text-xs text-[var(--an-ink-muted)] mt-1">Solo car travel avoided this week</p>
          </div>

          <div className="an-card-soft p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--an-surface)] border border-[var(--an-border)] text-[var(--an-ink-muted)]">
              Heuristic Estimate
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--an-ink)] mt-2">
              ~{impactMetrics.estimatedExposureReductionPct}%
            </div>
            <p className="text-xs text-[var(--an-ink-muted)] mt-1">Estimated daily exposure reduction</p>
          </div>
        </div>

        <p className="text-xs text-[var(--an-ink-muted)] border-t border-[var(--an-border)] pt-3">
          {impactMetrics.provenanceNote}
        </p>
      </section>

      {/* 2. Illustrative What-If Simulator */}
      <section aria-label="Commute swap simulator" className="an-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--an-amber-soft)] text-[var(--an-amber)]">
              Illustrative Simulation
            </span>
            <h3 className="text-lg font-bold text-[var(--an-ink)] mt-1">
              What-If Weekly Commute Swap Planner
            </h3>
          </div>
          <div className="text-right">
            <div className="text-xs text-[var(--an-ink-muted)]">Simulated 4-week CO2 avoided</div>
            <div className="text-xl font-bold font-mono text-[var(--an-accent)]">{simulatedMonthlyCo2Kg} kg CO2</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label htmlFor="commute-swaps-range" className="block text-xs font-semibold text-[var(--an-ink)] mb-2">
              Solo car trips swapped to transit/carpool per week: <span className="font-mono">{commuteSwaps}</span>
            </label>
            <input
              id="commute-swaps-range"
              type="range"
              min={0}
              max={14}
              value={commuteSwaps}
              onChange={(e) => setCommuteSwaps(Number(e.target.value))}
              className="w-full accent-[#0f766e] cursor-pointer"
            />
          </div>
          <div>
            <label htmlFor="trip-distance-range" className="block text-xs font-semibold text-[var(--an-ink)] mb-2">
              Average one-way trip distance: <span className="font-mono">{tripKm} km</span>
            </label>
            <input
              id="trip-distance-range"
              type="range"
              min={2}
              max={30}
              value={tripKm}
              onChange={(e) => setTripKm(Number(e.target.value))}
              className="w-full accent-[#0f766e] cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* 3. Multi-Modal Exposure & Emissions Comparison */}
      <section aria-label="Commute mode comparison" className="an-card p-6 sm:p-8 space-y-4">
        <div>
          <h3 className="text-lg font-bold text-[var(--an-ink)]">
            Commute Mode Comparison ({tripKm} km at AQI {environment.aqi})
          </h3>
          <p className="text-xs text-[var(--an-ink-muted)] mt-0.5">
            Calculated estimates comparing inhaled PM2.5 dose and tailpipe CO2 across travel modes.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--an-border)] text-[var(--an-ink-muted)]">
                <th className="py-2.5 pr-4 font-semibold">Mode</th>
                <th className="py-2.5 px-3 font-semibold">Est. Time</th>
                <th className="py-2.5 px-3 font-semibold">Est. Inhaled PM2.5</th>
                <th className="py-2.5 px-3 font-semibold">Est. CO2</th>
                <th className="py-2.5 pl-3 font-semibold">Guidance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--an-border)]">
              {commuteRows.map((row) => (
                <tr key={row.mode}>
                  <td className="py-3 pr-4 font-semibold text-[var(--an-ink)]">{row.label}</td>
                  <td className="py-3 px-3 font-mono text-[var(--an-ink-secondary)]">
                    {row.metrics.durationMinutes} min
                  </td>
                  <td className="py-3 px-3 font-mono text-[var(--an-ink-secondary)]">
                    {row.metrics.estimatedExposureUg} µg
                  </td>
                  <td className="py-3 px-3 font-mono text-[var(--an-ink-secondary)]">
                    {row.metrics.carbonEmissionsKg} kg
                  </td>
                  <td className="py-3 pl-3 text-xs text-[var(--an-ink-muted)]">
                    {row.metrics.recommendation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
});
