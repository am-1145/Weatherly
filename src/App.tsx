// ============================================================
// src/App.tsx
// Taaji Hawa Application Shell with lazy-loaded domain views
// ============================================================

import { memo, lazy, Suspense } from 'react';
import { AppContextProvider, useAppContext } from '@/context/AppContext';
import { TopNav } from '@/components/Navigation/TopNav';
import { TodayView } from '@/components/Today/TodayView';
import { HouseholdProfileModal } from '@/components/Onboarding/HouseholdProfileModal';
import { AccessibilityMode } from '@/types';

const IndoorView = lazy(() =>
  import('@/components/Indoor/IndoorView').then((m) => ({ default: m.IndoorView }))
);
const ImpactView = lazy(() =>
  import('@/components/Impact/ImpactView').then((m) => ({ default: m.ImpactView }))
);
const CommunityView = lazy(() =>
  import('@/components/Community/CommunityView').then((m) => ({ default: m.CommunityView }))
);

function ViewSkeleton() {
  return (
    <div role="status" aria-label="Loading section" className="space-y-4 animate-pulse">
      <div className="h-36 rounded-2xl bg-[var(--an-surface-soft)]" />
      <div className="h-48 rounded-2xl bg-[var(--an-surface-soft)]" />
      <span className="sr-only">Loading content…</span>
    </div>
  );
}

const AppShell = memo(function AppShell() {
  const { activeView, accessibilityMode } = useAppContext();

  const viewTitle =
    activeView === 'today'
      ? 'Today’s Clean-Air Briefing'
      : activeView === 'indoor'
      ? 'Home & Indoor Air Advisor'
      : activeView === 'impact'
      ? 'Impact & Low-Emission Routine'
      : 'Neighborhood Clean-Air Intelligence';

  return (
    <div
      className={`min-h-screen flex flex-col bg-[var(--an-bg)] text-[var(--an-ink)] ${
        accessibilityMode === AccessibilityMode.HighContrast ? 'contrast-125' : ''
      } ${accessibilityMode === AccessibilityMode.ReducedMotion ? 'reduced-motion' : ''}`}
    >
      <TopNav />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6"
      >
        <h1 className="sr-only">{viewTitle}</h1>

        <Suspense fallback={<ViewSkeleton />}>
          {activeView === 'today' && <TodayView />}
          {activeView === 'indoor' && <IndoorView />}
          {activeView === 'impact' && <ImpactView />}
          {activeView === 'community' && <CommunityView />}
        </Suspense>
      </main>

      <footer
        role="contentinfo"
        aria-label="Application footer"
        className="border-t border-[var(--an-border)] bg-[var(--an-surface)] py-5 px-4 sm:px-6 text-xs text-[var(--an-ink-muted)]"
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Taaji Hawa · Household Clean-Air &amp; Low-Emission Companion</span>
          <span>Informational guidance only — not a substitute for medical advice or emergency alerts.</span>
        </div>
      </footer>

      <HouseholdProfileModal />
    </div>
  );
});

export function App() {
  return (
    <AppContextProvider>
      <AppShell />
    </AppContextProvider>
  );
}

export default App;
