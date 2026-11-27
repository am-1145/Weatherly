// ============================================================
// src/components/Navigation/TopNav.tsx
// Clean, accessible top navigation bar + responsive mobile drawer
// ============================================================

import { memo, useEffect, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { AccessibilityMode, Language, type ViewId } from '@/types';

const NAV_ITEMS: Array<{ id: ViewId; label: string; shortDesc: string }> = [
  { id: 'today', label: 'Today', shortDesc: 'Briefing, AI & Planner' },
  { id: 'indoor', label: 'Home & Indoor', shortDesc: 'Rooms & Filtration' },
  { id: 'impact', label: 'Impact & Routine', shortDesc: 'Progress & Commute' },
  { id: 'community', label: 'Neighborhood', shortDesc: 'Challenges & Alerts' },
];

export const TopNav = memo(function TopNav() {
  const {
    activeView,
    setActiveView,
    household,
    setProfileModalOpen,
    environment,
    language,
    setLanguage,
    accessibilityMode,
    setAccessibilityMode,
    theme,
    toggleTheme,
  } = useAppContext();

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleSelectView = (view: ViewId) => {
    setActiveView(view);
    setMobileOpen(false);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = NAV_ITEMS[(idx + 1) % NAV_ITEMS.length];
      setActiveView(next.id);
      document.getElementById(`nav-tab-${next.id}`)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = NAV_ITEMS[(idx - 1 + NAV_ITEMS.length) % NAV_ITEMS.length];
      setActiveView(prev.id);
      document.getElementById(`nav-tab-${prev.id}`)?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveView(NAV_ITEMS[0].id);
      document.getElementById(`nav-tab-${NAV_ITEMS[0].id}`)?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = NAV_ITEMS[NAV_ITEMS.length - 1];
      setActiveView(last.id);
      document.getElementById(`nav-tab-${last.id}`)?.focus();
    }
  };

  return (
    <header
      role="banner"
      aria-label="Taaji Hawa navigation header"
      className="sticky top-0 z-30 bg-[var(--an-surface)]/95 backdrop-blur-sm border-b border-[var(--an-border)]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand + Household Location Trigger */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className="w-9 h-9 rounded-xl bg-[#0f766e] text-white flex items-center justify-center font-bold text-sm shadow-xs"
              aria-hidden="true"
            >
              TH
            </span>
            <div className="leading-tight">
              <span className="font-bold text-base tracking-tight text-[var(--an-ink)] block">
                Taaji Hawa
              </span>
              <span className="text-[11px] text-[var(--an-ink-muted)] hidden sm:block">
                Clean-Air Companion
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="ml-1 sm:ml-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--an-surface-soft)] hover:bg-[#e8e2d7] dark:hover:bg-[#26354d] text-[var(--an-ink)] border border-[var(--an-border)] transition-colors cursor-pointer truncate max-w-[180px] sm:max-w-[240px]"
            aria-label={`Edit household profile for ${household.locationName}`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                environment.aqi > 150
                  ? 'bg-red-600'
                  : environment.aqi > 100
                  ? 'bg-amber-600'
                  : 'bg-emerald-600'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">
              {household.locationName}
              {household.neighborhood ? ` · ${household.neighborhood}` : ''}
            </span>
          </button>
        </div>

        {/* Desktop Tab Navigation */}
        <nav aria-label="Primary sections" className="hidden lg:flex items-center">
          <div role="tablist" aria-label="Taaji Hawa views" className="flex items-center gap-1">
            {NAV_ITEMS.map((item, idx) => {
              const selected = activeView === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => handleSelectView(item.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#0f766e] text-white'
                      : 'text-[var(--an-ink-secondary)] hover:bg-[var(--an-surface-soft)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2">
          <label htmlFor="lang-select" className="sr-only">
            Language
          </label>
          <select
            id="lang-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="hidden sm:block text-xs font-medium px-2.5 py-1.5 rounded-lg bg-[var(--an-surface-soft)] border border-[var(--an-border)] text-[var(--an-ink)] cursor-pointer"
          >
            <option value={Language.English}>EN</option>
            <option value={Language.Hindi}>HI</option>
            <option value={Language.Arabic}>AR</option>
            <option value={Language.Spanish}>ES</option>
          </select>

          <button
            type="button"
            onClick={() =>
              setAccessibilityMode(
                accessibilityMode === AccessibilityMode.HighContrast
                  ? AccessibilityMode.Standard
                  : AccessibilityMode.HighContrast
              )
            }
            aria-pressed={accessibilityMode === AccessibilityMode.HighContrast}
            className="hidden md:inline-flex px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--an-surface-soft)] border border-[var(--an-border)] text-[var(--an-ink)] hover:opacity-90 cursor-pointer"
            title="Toggle high contrast"
          >
            Contrast
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--an-surface-soft)] border border-[var(--an-border)] text-[var(--an-ink)] cursor-pointer"
          >
            {theme === 'light' ? 'Dark' : 'Light'}
          </button>

          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="hidden sm:inline-flex px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--an-accent)] text-[var(--an-accent)] hover:bg-[var(--an-accent-soft)] cursor-pointer"
          >
            Household
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden px-3 py-2 rounded-lg text-xs font-semibold bg-[var(--an-surface-soft)] border border-[var(--an-border)] text-[var(--an-ink)] cursor-pointer"
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-[var(--an-border)] bg-[var(--an-surface)] px-4 py-4 space-y-2"
        >
          <nav aria-label="Mobile sections" className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const selected = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectView(item.id)}
                  aria-current={selected ? 'page' : undefined}
                  className={`p-3 rounded-xl text-left border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#0f766e] text-white border-[#0f766e]'
                      : 'bg-[var(--an-surface-soft)] text-[var(--an-ink)] border-[var(--an-border)]'
                  }`}
                >
                  <div className="text-sm font-semibold">{item.label}</div>
                  <div className={`text-[11px] ${selected ? 'text-teal-100' : 'text-[var(--an-ink-muted)]'}`}>
                    {item.shortDesc}
                  </div>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center justify-between pt-2 border-t border-[var(--an-border)] gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setProfileModalOpen(true);
              }}
              className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold border border-[var(--an-accent)] text-[var(--an-accent)] cursor-pointer"
            >
              Edit Household Profile
            </button>
            <select
              aria-label="Select language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="py-2 px-3 rounded-lg text-xs font-medium bg-[var(--an-surface-soft)] border border-[var(--an-border)] text-[var(--an-ink)]"
            >
              <option value={Language.English}>English</option>
              <option value={Language.Hindi}>Hindi</option>
              <option value={Language.Arabic}>Arabic</option>
              <option value={Language.Spanish}>Spanish</option>
            </select>
          </div>
        </div>
      )}
    </header>
  );
});
