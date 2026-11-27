// ============================================================
// src/components/Indoor/IndoorView.tsx
// Budget-conscious Indoor Clean-Air Advisor & Room Calculator
// ============================================================

import { memo, useMemo, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import {
  calculateRequiredCADR,
  calculateRoomVolume,
  estimatePurificationTime,
} from '@/lib/airQualityMath';

const BUDGET_OPTIONS = [
  {
    tier: 'Zero-Cost Habits',
    cost: '$0',
    benefit: 'Reduces indoor PM2.5 spikes from cooking and resuspended dust by ~20–40% (estimated).',
    maintenance: 'Daily habit: wet-mop instead of dry sweeping; use pot lids + exhaust fan; seal door gaps with rolled towels.',
    limitations: 'Does not filter fine smoke that leaks in from outdoors during severe smog.',
  },
  {
    tier: 'DIY Box-Fan MERV-13 Filter (Corsi-Rosenthal)',
    cost: '~$35–$45',
    benefit: 'Delivers ~250–350 m³/h clean air delivery in a single closed room.',
    maintenance: 'Replace MERV-13 furnace filters every 3–6 months; vacuum outer pre-screen monthly.',
    limitations: 'Noisier than commercial units; reduces airborne particles but does not eliminate all health risks or gaseous pollutants like NO2.',
  },
  {
    tier: 'Commercial True-HEPA Purifier',
    cost: '$110–$280',
    benefit: 'Quiet overnight operation for bedrooms/nurseries with predictable CADR.',
    maintenance: 'Replace HEPA cartridge every 6–12 months; avoid ozone/ionizer modes.',
    limitations: 'Effective only for the room it is sized for when doors/windows remain closed.',
  },
];

export const IndoorView = memo(function IndoorView() {
  const { rooms, updateRoom, environment } = useAppContext();
  const [selectedRoomId, setSelectedRoomId] = useState(rooms[0]?.roomId || 'R-1');

  const activeRoom = useMemo(
    () => rooms.find((r) => r.roomId === selectedRoomId) || rooms[0],
    [rooms, selectedRoomId]
  );

  const volumeM3 = useMemo(
    () => calculateRoomVolume(activeRoom.areaSqMeters, activeRoom.ceilingHeightMeters),
    [activeRoom.areaSqMeters, activeRoom.ceilingHeightMeters]
  );

  const requiredCadr = useMemo(() => calculateRequiredCADR(volumeM3, 4), [volumeM3]);

  const effectiveAch = useMemo(() => {
    if (activeRoom.purifierCadrM3H <= 0) return 0.3;
    return Math.round((activeRoom.purifierCadrM3H / volumeM3) * 10) / 10;
  }, [activeRoom.purifierCadrM3H, volumeM3]);

  const clearanceMins = useMemo(() => {
    if (activeRoom.purifierCadrM3H <= 0) return null;
    return estimatePurificationTime(volumeM3, activeRoom.purifierCadrM3H, 0.8);
  }, [volumeM3, activeRoom.purifierCadrM3H]);

  return (
    <div className="space-y-8">
      {/* Room Ventilation & Filtration Calculator */}
      <section aria-label="Room clean-air calculator" className="an-card p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[var(--an-ink)]">Indoor Clean-Air Advisor</h2>
          <p className="text-sm text-[var(--an-ink-muted)] mt-1">
            Calculate room airflow needs for 4 Air Changes per Hour (ACH) and compare budget-friendly filtration options.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Select room">
          {rooms.map((room) => (
            <button
              key={room.roomId}
              type="button"
              aria-pressed={room.roomId === activeRoom.roomId}
              onClick={() => setSelectedRoomId(room.roomId)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                room.roomId === activeRoom.roomId
                  ? 'bg-[#0f766e] text-white border-[#0f766e]'
                  : 'bg-[var(--an-surface-soft)] text-[var(--an-ink)] border-[var(--an-border)]'
              }`}
            >
              {room.roomName}
            </button>
          ))}
        </div>

        <fieldset className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[var(--an-border)]">
          <legend className="sr-only">Room dimensions and purifier CADR</legend>
          <div>
            <label htmlFor="room-area-input" className="block text-xs font-medium text-[var(--an-ink-secondary)] mb-1">
              Floor Area (m²)
            </label>
            <input
              id="room-area-input"
              type="number"
              min={4}
              max={200}
              value={activeRoom.areaSqMeters}
              onChange={(e) =>
                updateRoom(activeRoom.roomId, { areaSqMeters: Math.max(4, Math.min(200, Number(e.target.value) || 4)) })
              }
              className="w-full px-3 py-2 rounded-lg border border-[var(--an-border)] bg-[var(--an-bg)] text-sm font-mono text-[var(--an-ink)]"
            />
          </div>
          <div>
            <label htmlFor="room-height-input" className="block text-xs font-medium text-[var(--an-ink-secondary)] mb-1">
              Ceiling Height (m)
            </label>
            <input
              id="room-height-input"
              type="number"
              min={2}
              max={6}
              step={0.1}
              value={activeRoom.ceilingHeightMeters}
              onChange={(e) =>
                updateRoom(activeRoom.roomId, {
                  ceilingHeightMeters: Math.max(2, Math.min(6, Number(e.target.value) || 2.8)),
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[var(--an-border)] bg-[var(--an-bg)] text-sm font-mono text-[var(--an-ink)]"
            />
          </div>
          <div>
            <label htmlFor="room-cadr-input" className="block text-xs font-medium text-[var(--an-ink-secondary)] mb-1">
              Filter / DIY Fan CADR (m³/h)
            </label>
            <input
              id="room-cadr-input"
              type="number"
              min={0}
              max={1200}
              step={10}
              value={activeRoom.purifierCadrM3H}
              onChange={(e) => {
                const val = Math.max(0, Math.min(1200, Number(e.target.value) || 0));
                updateRoom(activeRoom.roomId, { purifierCadrM3H: val, hasAirPurifier: val > 0 });
              }}
              className="w-full px-3 py-2 rounded-lg border border-[var(--an-border)] bg-[var(--an-bg)] text-sm font-mono text-[var(--an-ink)]"
            />
          </div>
        </fieldset>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="an-card-soft p-4">
            <div className="text-xs text-[var(--an-ink-muted)]">Required CADR (4 ACH)</div>
            <div className="text-xl font-bold font-mono text-[var(--an-ink)] mt-1">{requiredCadr} m³/h</div>
            <div className="text-[11px] text-[var(--an-ink-muted)] mt-0.5">Room volume: {volumeM3} m³</div>
          </div>
          <div className="an-card-soft p-4">
            <div className="text-xs text-[var(--an-ink-muted)]">Current Air Changes / Hr</div>
            <div className="text-xl font-bold font-mono text-[var(--an-ink)] mt-1">{effectiveAch} ACH</div>
            <div className="text-[11px] text-[var(--an-ink-muted)] mt-0.5">
              {effectiveAch >= 4 ? 'Meets 4 ACH target' : 'Below 4 ACH target'}
            </div>
          </div>
          <div className="an-card-soft p-4">
            <div className="text-xs text-[var(--an-ink-muted)]">Est. 80% Clearance Time</div>
            <div className="text-xl font-bold font-mono text-[var(--an-ink)] mt-1">
              {clearanceMins !== null ? `${clearanceMins} min` : 'No active filter'}
            </div>
            <div className="text-[11px] text-[var(--an-ink-muted)] mt-0.5">Calculated first-order decay</div>
          </div>
        </div>
      </section>

      {/* Budget-Conscious Filtration & Habit Tiers */}
      <section aria-label="Budget-conscious indoor air options" className="an-card p-6 sm:p-8 space-y-4">
        <div>
          <h3 className="text-lg font-bold text-[var(--an-ink)]">Practical Options by Budget</h3>
          <p className="text-xs text-[var(--an-ink-muted)] mt-0.5">
            Note: Indoor filtration reduces airborne particulate concentration but does not eliminate all health risks from severe outdoor smog.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BUDGET_OPTIONS.map((opt) => (
            <article key={opt.tier} className="an-card-soft p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[var(--an-ink)]">{opt.tier}</h4>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--an-surface)] border border-[var(--an-border)] text-[var(--an-accent)]">
                  {opt.cost}
                </span>
              </div>
              <p className="text-xs text-[var(--an-ink-secondary)]">
                <strong>Expected benefit:</strong> {opt.benefit}
              </p>
              <p className="text-xs text-[var(--an-ink-secondary)]">
                <strong>Maintenance:</strong> {opt.maintenance}
              </p>
              <p className="text-xs text-[var(--an-ink-muted)]">
                <strong>Limitations:</strong> {opt.limitations}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Cooking & Window Guidance */}
      <section aria-label="Ventilation and cooking guidance" className="an-card p-6 sm:p-8 space-y-4">
        <h3 className="text-lg font-bold text-[var(--an-ink)]">
          Ventilation &amp; Cooking Habits (Current AQI: {environment.aqi})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="an-card-soft p-4 space-y-1.5">
            <div className="font-bold text-[var(--an-ink)]">When to Open Windows</div>
            <p className="text-[var(--an-ink-secondary)]">
              {environment.inversionRisk || environment.aqi > 130
                ? 'Avoid opening exterior windows during 06:00–10:30 and 18:00–22:00 when cold air traps exhaust near ground level. Air out briefly (10–15 min) between 13:00 and 15:30.'
                : 'Cross-ventilate for 15–20 minutes during midday when winds help disperse urban emissions.'}
            </p>
          </div>
          <div className="an-card-soft p-4 space-y-1.5">
            <div className="font-bold text-[var(--an-ink)]">Cooking &amp; Dust Prevention</div>
            <p className="text-[var(--an-ink-secondary)]">
              Always run your range hood or kitchen exhaust while frying, keep lids on pots to cut steam/smoke and gas/electric use, and use damp microfiber cloths rather than dry brooms.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
});
