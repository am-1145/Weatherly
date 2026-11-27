// ============================================================
// src/components/Today/TodayView.tsx
// Flagship Today Briefing: Environmental Snapshot + AI Decision
// Assistant + Smart Household Action Planner
// ============================================================

import { memo, useMemo, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { getAQIColor } from '@/lib/airQualityMath';
import type { ActionPeriod } from '@/types';

const QUICK_QUESTIONS = [
  'Is it a good idea to go for a morning walk today?',
  'When should I ventilate my room?',
  'Should my child play outdoors today?',
  'What is the safest practical way to commute?',
  'How can I reduce indoor pollution without buying expensive equipment?',
  'What changes can I make to reduce my household emissions?',
];

const PERIOD_LABELS: Array<{ id: ActionPeriod; label: string; windowHint: string }> = [
  { id: 'morning', label: 'Morning', windowHint: '06:00 – 11:00' },
  { id: 'afternoon', label: 'Afternoon', windowHint: '11:00 – 17:00' },
  { id: 'evening', label: 'Evening', windowHint: '17:00 – 21:00' },
  { id: 'night', label: 'Night', windowHint: '21:00 – 06:00' },
];

export const TodayView = memo(function TodayView() {
  const {
    household,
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
  } = useAppContext();

  const [questionInput, setQuestionInput] = useState('');

  const aqiColor = getAQIColor(environment.aqi);
  const completedCount = dailyPlan.tasks.filter((t) => t.completed).length;
  const totalCount = dailyPlan.tasks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const sparklinePoints = useMemo(() => {
    const vals = environment.hourlyAqiTrend;
    if (!vals.length) return '';
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = Math.max(10, max - min);
    return vals
      .map((v, i) => {
        const x = (i / Math.max(1, vals.length - 1)) * 160;
        const y = 32 - ((v - min) / span) * 26;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [environment.hourlyAqiTrend]);

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim()) return;
    await askAssistant(questionInput.trim());
    setQuestionInput('');
  };

  return (
    <div className="space-y-8">
      {/* Onboarding Prompt Banner if not completed */}
      {!household.onboardingCompleted && (
        <section
          aria-label="Household onboarding prompt"
          className="an-card-soft p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h2 className="text-sm font-bold text-[var(--an-ink)]">
              Tailor Taaji Hawa to your household
            </h2>
            <p className="text-xs text-[var(--an-ink-muted)] mt-0.5">
              Set your neighborhood, children or elderly members, home size, and budget tier for personalized guidance.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="shrink-0 px-4 py-2 rounded-xl text-xs font-semibold bg-[#0f766e] hover:bg-[#115e59] text-white cursor-pointer"
          >
            Personalize Household
          </button>
        </section>
      )}

      {/* 1. Environmental Briefing Hero */}
      <section aria-label="Local air-quality briefing" className="an-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                  environment.isFallback
                    ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                    : 'bg-teal-50 text-teal-900 dark:bg-teal-950/60 dark:text-teal-200'
                }`}
              >
                {environment.isFallback ? 'Illustrative Fallback' : 'Live External Feed'}
              </span>
              <span className="text-xs text-[var(--an-ink-muted)]">
                {environment.sourceLabel} · Updated{' '}
                {new Date(environment.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--an-ink)] tracking-tight">
              {environment.locationName}
              {environment.neighborhood ? ` — ${environment.neighborhood}` : ''}
            </h2>
            <p className="text-xs text-[var(--an-ink-muted)] max-w-2xl">{environment.limitationsNote}</p>
          </div>

          <button
            type="button"
            onClick={() => void refreshEnvironment()}
            disabled={isEnvLoading}
            className="shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--an-border)] bg-[var(--an-surface-soft)] text-[var(--an-ink)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {isEnvLoading ? 'Refreshing…' : 'Refresh Air Data'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-2 border-t border-[var(--an-border)]">
          {/* Primary AQI & Category */}
          <div className="md:col-span-4 flex items-center gap-4">
            <div
              className="w-20 h-20 rounded-2xl flex flex-col items-center justify-center text-white shrink-0 shadow-xs"
              style={{ backgroundColor: aqiColor }}
            >
              <span className="text-2xl font-bold font-mono leading-none">{environment.aqi}</span>
              <span className="text-[10px] uppercase tracking-wider mt-1 font-semibold">US AQI</span>
            </div>
            <div>
              <div className="text-base font-bold text-[var(--an-ink)]">{environment.category}</div>
              <div className="text-xs text-[var(--an-ink-muted)] mt-0.5">
                Primary pollutant: <strong>{environment.dominantPollutant}</strong>
              </div>
              {environment.inversionRisk && (
                <div className="mt-1.5 inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--an-amber-soft)] text-[var(--an-amber)]">
                  Morning/Evening Inversion Trap Active
                </div>
              )}
            </div>
          </div>

          {/* Key Pollutants & Weather */}
          <div className="md:col-span-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="an-card-soft p-3">
              <div className="text-[11px] text-[var(--an-ink-muted)]">PM2.5</div>
              <div className="text-sm font-bold font-mono text-[var(--an-ink)]">{environment.pm25} µg/m³</div>
            </div>
            <div className="an-card-soft p-3">
              <div className="text-[11px] text-[var(--an-ink-muted)]">PM10</div>
              <div className="text-sm font-bold font-mono text-[var(--an-ink)]">{environment.pm10} µg/m³</div>
            </div>
            <div className="an-card-soft p-3">
              <div className="text-[11px] text-[var(--an-ink-muted)]">Temp</div>
              <div className="text-sm font-bold font-mono text-[var(--an-ink)]">{environment.temperatureC}°C</div>
            </div>
            <div className="an-card-soft p-3">
              <div className="text-[11px] text-[var(--an-ink-muted)]">Wind</div>
              <div className="text-sm font-bold font-mono text-[var(--an-ink)]">{environment.windSpeedKmh} km/h</div>
            </div>
          </div>

          {/* 7-hour trend sparkline with WCAG .sr-only twin */}
          <div className="md:col-span-3 an-card-soft p-3">
            <div className="text-[11px] font-medium text-[var(--an-ink-muted)] mb-1">Recent 7-hr AQI Trend</div>
            <span className="sr-only">
              Hourly AQI trend values: {environment.hourlyAqiTrend.join(', ')}
            </span>
            <svg viewBox="0 0 160 36" className="w-full h-9" aria-hidden="true">
              <polyline
                fill="none"
                stroke={aqiColor}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={sparklinePoints}
              />
            </svg>
          </div>
        </div>
      </section>

      {/* 2. AI Daily Decision Assistant */}
      <section aria-label="AI daily decision assistant" className="an-card p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-[var(--an-ink)]">Daily Decision Assistant</h2>
          <p className="text-sm text-[var(--an-ink-muted)] mt-1">
            Ask practical questions tailored to your household ({household.householdSize}{' '}
            {household.householdSize === 1 ? 'person' : 'people'}, {household.budgetTier} budget) and current air conditions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Quick household questions">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isAssistantLoading}
              onClick={() => void askAssistant(q)}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--an-surface-soft)] hover:bg-[var(--an-accent-soft)] border border-[var(--an-border)] text-[var(--an-ink)] transition-colors cursor-pointer disabled:opacity-50 text-left"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={handleAskSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <label htmlFor="assistant-question-input" className="sr-only">
            Ask a clean-air question
          </label>
          <input
            id="assistant-question-input"
            type="text"
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            maxLength={400}
            placeholder="Ask e.g. 'Can we open the kitchen window while cooking?'"
            className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--an-border)] bg-[var(--an-bg)] text-sm text-[var(--an-ink)]"
          />
          <button
            type="submit"
            disabled={isAssistantLoading || !questionInput.trim()}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0f766e] hover:bg-[#115e59] text-white disabled:opacity-50 cursor-pointer"
          >
            {isAssistantLoading ? 'Analyzing…' : 'Get Guidance'}
          </button>
        </form>

        <div aria-live="polite" className="sr-only">
          {isAssistantLoading ? 'Generating personalized guidance...' : ''}
        </div>

        {assistantError && (
          <div role="alert" className="p-3 rounded-xl bg-[var(--an-danger-soft)] text-[var(--an-danger)] text-xs font-medium">
            {assistantError}
          </div>
        )}

        {lastDecision && (
          <article aria-label="Assistant recommendation" className="an-card-soft p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--an-border)] pb-3">
              <h3 className="text-sm font-bold text-[var(--an-ink)]">“{lastDecision.question}”</h3>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-md bg-[var(--an-surface)] border border-[var(--an-border)] font-semibold text-[var(--an-ink-secondary)]">
                  Confidence: {lastDecision.confidence}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[var(--an-surface)] border border-[var(--an-border)] text-[var(--an-ink-muted)]">
                  {lastDecision.generatedBy === 'gemini' ? 'Gemini AI' : 'Deterministic Guidance'}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--an-surface)] border border-[var(--an-border)]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--an-accent)]">
                Recommendation
              </div>
              <p className="text-sm sm:text-base font-semibold text-[var(--an-ink)] mt-1">
                {lastDecision.recommendation}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[var(--an-surface)] border border-[var(--an-border)]">
                <div className="font-bold text-[var(--an-ink)] mb-1">Why this was recommended</div>
                <p className="text-[var(--an-ink-secondary)] leading-relaxed">{lastDecision.reasoning}</p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--an-surface)] border border-[var(--an-border)]">
                <div className="font-bold text-[var(--an-ink)] mb-1">Practical Alternative</div>
                <p className="text-[var(--an-ink-secondary)] leading-relaxed">{lastDecision.practicalAlternative}</p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--an-surface)] border border-[var(--an-border)]">
                <div className="font-bold text-[var(--an-ink)] mb-1">Expected Benefit &amp; Effort</div>
                <p className="text-[var(--an-ink-secondary)]">
                  <strong>Benefit:</strong> {lastDecision.expectedBenefit}
                </p>
                <p className="text-[var(--an-ink-muted)] mt-1">
                  <strong>Effort/Cost:</strong> {lastDecision.costOrEffort}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--an-surface)] border border-[var(--an-border)]">
                <div className="font-bold text-[var(--an-ink)] mb-1">Data Source &amp; Limitations</div>
                <p className="text-[var(--an-ink-secondary)]">{lastDecision.dataSourceAndFreshness}</p>
                <p className="text-[var(--an-ink-muted)] mt-1">{lastDecision.limitations}</p>
              </div>
            </div>
          </article>
        )}
      </section>

      {/* 3. Smart Household Action Planner */}
      <section aria-label="Smart household action planner" className="an-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[var(--an-ink)]">Today’s Household Action Plan</h2>
            <p className="text-sm text-[var(--an-ink-muted)] mt-0.5">{dailyPlan.summary}</p>
            <p className="text-xs text-[var(--an-accent)] font-semibold mt-1">
              Best outdoor window: {dailyPlan.optimalOutdoorWindow}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs font-bold font-mono text-[var(--an-ink)]">
                {completedCount}/{totalCount} Done ({progressPct}%)
              </div>
              <div className="w-28 h-2 rounded-full bg-[var(--an-surface-soft)] overflow-hidden mt-1">
                <div
                  className="h-full bg-[#0f766e] transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => void regenerateDailyPlan()}
              disabled={isPlanLoading}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--an-border)] bg-[var(--an-surface-soft)] text-[var(--an-ink)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {isPlanLoading ? 'Updating…' : 'Refresh Plan'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PERIOD_LABELS.map((period) => {
            const periodTasks = dailyPlan.tasks.filter((t) => t.period === period.id);
            return (
              <div key={period.id} className="an-card-soft p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--an-border)] pb-2">
                  <h3 className="text-sm font-bold text-[var(--an-ink)]">{period.label}</h3>
                  <span className="text-[11px] font-mono text-[var(--an-ink-muted)]">{period.windowHint}</span>
                </div>
                {periodTasks.length === 0 ? (
                  <p className="text-xs text-[var(--an-ink-muted)]">No specific tasks for this window.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {periodTasks.map((task) => (
                      <li
                        key={task.id}
                        className="p-3 rounded-xl bg-[var(--an-surface)] border border-[var(--an-border)] flex items-start gap-3"
                      >
                        <input
                          id={`task-${task.id}`}
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleTaskCompleted(task.id)}
                          className="mt-1 w-4 h-4 accent-[#0f766e] cursor-pointer shrink-0"
                        />
                        <label htmlFor={`task-${task.id}`} className="flex-1 cursor-pointer">
                          <div
                            className={`text-sm font-semibold ${
                              task.completed
                                ? 'line-through text-[var(--an-ink-muted)]'
                                : 'text-[var(--an-ink)]'
                            }`}
                          >
                            {task.title}
                          </div>
                          <p className="text-xs text-[var(--an-ink-secondary)] mt-0.5">{task.description}</p>
                          <span className="inline-block mt-1.5 text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--an-accent-soft)] text-[var(--an-accent)]">
                            {task.impactLabel}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
});
