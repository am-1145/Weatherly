// ============================================================
// src/components/Onboarding/HouseholdProfileModal.tsx
// Skippable, personalized household onboarding & profile editor
// ============================================================

import { memo, useEffect, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { airQualityClient } from '@/services/airQualityClient';
import type {
  BudgetTier,
  GeoLocationResult,
  HomeType,
  HouseholdProfile,
  TransportOption,
} from '@/types';

const PRESET_CITIES: GeoLocationResult[] = [
  { id: 1, name: 'New Delhi', country: 'India', latitude: 28.6139, longitude: 77.209 },
  { id: 2, name: 'Lahore', country: 'Pakistan', latitude: 31.5204, longitude: 74.3587 },
  { id: 3, name: 'Beijing', country: 'China', latitude: 39.9042, longitude: 116.4074 },
  { id: 4, name: 'London', country: 'United Kingdom', latitude: 51.5074, longitude: -0.1278 },
  { id: 5, name: 'Los Angeles', country: 'United States', latitude: 34.0522, longitude: -118.2437 },
];

const TRANSPORT_CHOICES: Array<{ id: TransportOption; label: string }> = [
  { id: 'metro', label: 'Metro / Rail' },
  { id: 'bus', label: 'Bus' },
  { id: 'walking', label: 'Walking' },
  { id: 'cycling', label: 'Cycling' },
  { id: 'carpool', label: 'Carpool' },
  { id: 'ev', label: 'Electric Vehicle' },
  { id: 'car', label: 'Gasoline Car' },
];

export const HouseholdProfileModal = memo(function HouseholdProfileModal() {
  const {
    household,
    updateHousehold,
    isProfileModalOpen,
    setProfileModalOpen,
    refreshEnvironment,
    regenerateDailyPlan,
  } = useAppContext();

  const [draft, setDraft] = useState<HouseholdProfile>(household);
  const [cityQuery, setCityQuery] = useState(household.locationName);
  const [searchResults, setSearchResults] = useState<GeoLocationResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (isProfileModalOpen) {
      setDraft(household);
      setCityQuery(household.locationName);
      setSearchResults([]);
    }
  }, [isProfileModalOpen, household]);

  useEffect(() => {
    if (!isProfileModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isProfileModalOpen, setProfileModalOpen]);

  if (!isProfileModalOpen) return null;

  const handleSearchCity = async () => {
    if (!cityQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await airQualityClient.searchLocations(cityQuery);
      setSearchResults(res.results);
    } catch {
      setSearchResults(PRESET_CITIES);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectCity = (loc: GeoLocationResult) => {
    setDraft((prev) => ({
      ...prev,
      locationName: loc.name,
      latitude: loc.latitude,
      longitude: loc.longitude,
    }));
    setCityQuery(loc.name);
    setSearchResults([]);
  };

  const toggleTransport = (mode: TransportOption) => {
    setDraft((prev) => {
      const exists = prev.transportOptions.includes(mode);
      const next = exists
        ? prev.transportOptions.filter((m) => m !== mode)
        : [...prev.transportOptions, mode];
      return { ...prev, transportOptions: next.length > 0 ? next : ['walking'] };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const completed: HouseholdProfile = {
      ...draft,
      onboardingCompleted: true,
    };
    updateHousehold(completed);
    setProfileModalOpen(false);
    await refreshEnvironment(completed);
    await regenerateDailyPlan(completed);
  };

  const handleSkip = () => {
    updateHousehold({ onboardingCompleted: true });
    setProfileModalOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="household-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs overflow-y-auto"
    >
      <div className="an-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--an-border)] pb-4">
          <div>
            <h2 id="household-dialog-title" className="text-xl font-bold text-[var(--an-ink)]">
              Personalize Your Household Profile
            </h2>
            <p className="text-sm text-[var(--an-ink-muted)] mt-1">
              Tailors daily air-quality advice, indoor filtration options, and commute alternatives. Optional fields can be skipped.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            className="text-xs font-semibold text-[var(--an-ink-muted)] hover:text-[var(--an-ink)] px-2.5 py-1.5 rounded-lg border border-[var(--an-border)] cursor-pointer"
          >
            Skip / Close
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Location & Neighborhood */}
          <fieldset className="space-y-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-[var(--an-ink-muted)]">
              1. Location &amp; Neighborhood
            </legend>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1">
                <label htmlFor="city-search-input" className="block text-xs font-medium text-[var(--an-ink-secondary)] mb-1">
                  City
                </label>
                <div className="flex gap-2">
                  <input
                    id="city-search-input"
                    type="text"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder="Search city (e.g., Delhi, Lahore, London)"
                    className="flex-1 px-3 py-2 rounded-lg border border-[var(--an-border)] bg-[var(--an-bg)] text-sm text-[var(--an-ink)]"
                  />
                  <button
                    type="button"
                    onClick={handleSearchCity}
                    disabled={isSearching}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--an-surface-soft)] border border-[var(--an-border)] text-[var(--an-ink)] hover:opacity-90 cursor-pointer"
                  >
                    {isSearching ? 'Searching…' : 'Find'}
                  </button>
                </div>
              </div>
              <div className="sm:w-52">
                <label htmlFor="neighborhood-input" className="block text-xs font-medium text-[var(--an-ink-secondary)] mb-1">
                  Neighborhood (Optional)
                </label>
                <input
                  id="neighborhood-input"
                  type="text"
                  value={draft.neighborhood}
                  onChange={(e) => setDraft((p) => ({ ...p, neighborhood: e.target.value }))}
                  placeholder="e.g., Green Park"
                  className="w-full px-3 py-2 rounded-lg border border-[var(--an-border)] bg-[var(--an-bg)] text-sm text-[var(--an-ink)]"
                />
              </div>
            </div>

            {searchResults.length > 0 && (
              <ul className="border border-[var(--an-border)] rounded-lg divide-y divide-[var(--an-border)] bg-[var(--an-bg)]">
                {searchResults.map((loc) => (
                  <li key={loc.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectCity(loc)}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-[var(--an-surface-soft)] flex justify-between items-center cursor-pointer"
                    >
                      <span className="font-semibold text-[var(--an-ink)]">
                        {loc.name}
                        {loc.admin1 ? `, ${loc.admin1}` : ''}
                      </span>
                      <span className="text-[var(--an-ink-muted)]">{loc.country}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap gap-1.5">
              {PRESET_CITIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectCity(c)}
                  className={`px-2.5 py-1 rounded-full text-xs border cursor-pointer ${
                    draft.locationName === c.name
                      ? 'bg-[#0f766e] text-white border-[#0f766e]'
                      : 'bg-[var(--an-surface-soft)] text-[var(--an-ink-secondary)] border-[var(--an-border)]'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Household & Vulnerability */}
          <fieldset className="space-y-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-[var(--an-ink-muted)]">
              2. Household &amp; Health Sensitivity
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="household-size" className="block text-xs font-medium text-[var(--an-ink-secondary)] mb-1">
                  Household Size
                </label>
                <input
                  id="household-size"
                  type="number"
                  min={1}
                  max={20}
                  value={draft.householdSize}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, householdSize: Math.max(1, Math.min(20, Number(e.target.value) || 1)) }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[var(--an-border)] bg-[var(--an-bg)] text-sm text-[var(--an-ink)]"
                />
              </div>

              <div>
                <label htmlFor="home-type" className="block text-xs font-medium text-[var(--an-ink-secondary)] mb-1">
                  Home Type
                </label>
                <select
                  id="home-type"
                  value={draft.homeType}
                  onChange={(e) => setDraft((p) => ({ ...p, homeType: e.target.value as HomeType }))}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--an-border)] bg-[var(--an-bg)] text-sm text-[var(--an-ink)]"
                >
                  <option value="apartment">Apartment / Flat</option>
                  <option value="townhouse">Townhouse</option>
                  <option value="detached">Detached House</option>
                  <option value="multi-gen">Multi-generational Home</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-[var(--an-ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.hasChildren}
                  onChange={(e) => setDraft((p) => ({ ...p, hasChildren: e.target.checked }))}
                  className="w-4 h-4 accent-[#0f766e]"
                />
                Children at home
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-[var(--an-ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.hasElderly}
                  onChange={(e) => setDraft((p) => ({ ...p, hasElderly: e.target.checked }))}
                  className="w-4 h-4 accent-[#0f766e]"
                />
                Elderly family members
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-[var(--an-ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.hasRespiratorySensitivity}
                  onChange={(e) => setDraft((p) => ({ ...p, hasRespiratorySensitivity: e.target.checked }))}
                  className="w-4 h-4 accent-[#0f766e]"
                />
                Asthma / Respiratory sensitivity
              </label>
            </div>
          </fieldset>

          {/* Budget & Room Size */}
          <fieldset className="space-y-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-[var(--an-ink-muted)]">
              3. Home Size &amp; Improvement Budget
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="approx-room-sqm" className="block text-xs font-medium text-[var(--an-ink-secondary)] mb-1">
                  Primary Room Size (m²)
                </label>
                <input
                  id="approx-room-sqm"
                  type="number"
                  min={6}
                  max={200}
                  value={draft.approxRoomSqM}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, approxRoomSqM: Math.max(6, Math.min(200, Number(e.target.value) || 20)) }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[var(--an-border)] bg-[var(--an-bg)] text-sm text-[var(--an-ink)]"
                />
              </div>
              <div>
                <label htmlFor="budget-tier" className="block text-xs font-medium text-[var(--an-ink-secondary)] mb-1">
                  Clean-Air Budget Tier
                </label>
                <select
                  id="budget-tier"
                  value={draft.budgetTier}
                  onChange={(e) => setDraft((p) => ({ ...p, budgetTier: e.target.value as BudgetTier }))}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--an-border)] bg-[var(--an-bg)] text-sm text-[var(--an-ink)]"
                >
                  <option value="free">$0 — Free daily habits only</option>
                  <option value="low">Low Budget (&lt;$50 — DIY MERV-13 filter)</option>
                  <option value="moderate">Moderate ($100+ — Commercial HEPA)</option>
                </select>
              </div>
            </div>
          </fieldset>

          {/* Transport Options */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-bold uppercase tracking-wider text-[var(--an-ink-muted)]">
              4. Available Transportation (Optional)
            </legend>
            <div className="flex flex-wrap gap-2">
              {TRANSPORT_CHOICES.map((opt) => {
                const active = draft.transportOptions.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTransport(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0f766e] text-white border-[#0f766e]'
                        : 'bg-[var(--an-surface-soft)] text-[var(--an-ink-secondary)] border-[var(--an-border)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--an-border)]">
            <button
              type="button"
              onClick={handleSkip}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--an-ink-secondary)] hover:bg-[var(--an-surface-soft)] cursor-pointer"
            >
              Skip for now
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0f766e] hover:bg-[#115e59] text-white shadow-xs cursor-pointer"
            >
              Save Household &amp; Update Briefing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});
