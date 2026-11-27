// ============================================================
// src/components/Community/CommunityView.tsx
// Privacy-First Neighborhood Intelligence & Multilingual Advisories
// ============================================================

import { memo, useMemo, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { calculateCommunityOffset } from '@/lib/airQualityMath';
import { aiAssistantClient } from '@/services/aiAssistantClient';

export const CommunityView = memo(function CommunityView() {
  const { pledges, togglePledge, environment, language } = useAppContext();
  const [advisory, setAdvisory] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const collectiveOffsets = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of pledges) {
      counts[p.category] = p.currentParticipants;
    }
    return calculateCommunityOffset(counts);
  }, [pledges]);

  const handleGenerateAdvisory = async () => {
    setIsGenerating(true);
    try {
      const text = await aiAssistantClient.generateEmergencyAdvisory(environment, language);
      setAdvisory(text);
    } catch {
      setAdvisory(
        `Community Air Advisory for ${environment.locationName}: Current AQI is ${environment.aqi}. Keep windows closed during calm hours, avoid idling or waste burning, and check on elderly neighbors.`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Privacy Guarantee & Neighborhood Overview */}
      <section aria-label="Neighborhood collective action" className="an-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--an-accent-soft)] text-[var(--an-accent)]">
              Privacy-First Community
            </span>
            <h2 className="text-2xl font-bold text-[var(--an-ink)] mt-2">
              Neighborhood Clean-Air Intelligence
            </h2>
            <p className="text-sm text-[var(--an-ink-muted)] mt-1 max-w-2xl">
              Coordinate low-emission habits and wellness check-ins without exposing your personal household profile publicly.
            </p>
          </div>

          <div className="an-card-soft p-4 shrink-0">
            <div className="text-[11px] text-[var(--an-ink-muted)]">Illustrative Neighborhood Estimate</div>
            <div className="text-lg font-bold font-mono text-[var(--an-ink)] mt-0.5">
              {collectiveOffsets.co2SavedKg} kg CO2 · {collectiveOffsets.pm25AvertedGrams} g PM2.5
            </div>
          </div>
        </div>

        {/* Neighborhood Clean-Air Challenges */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {pledges.map((p) => (
            <article key={p.id} className="an-card-soft p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--an-ink)]">{p.title}</h3>
                  <span className="text-xs font-mono text-[var(--an-ink-muted)]">
                    {p.currentParticipants}/{p.targetParticipants}
                  </span>
                </div>
                <p className="text-xs text-[var(--an-ink-secondary)] mt-1">{p.description}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--an-border)]">
                <span className="text-[11px] text-[var(--an-ink-muted)]">
                  Est. {p.impactPerPersonKg} kg CO2/person
                </span>
                <button
                  type="button"
                  aria-pressed={p.userPledged}
                  onClick={() => togglePledge(p.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    p.userPledged
                      ? 'bg-[#0f766e] text-white'
                      : 'bg-[var(--an-surface)] border border-[var(--an-border)] text-[var(--an-ink)]'
                  }`}
                >
                  {p.userPledged ? 'Joined Challenge' : 'Join Challenge'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Carpool & Vulnerable Neighbor Check-In Concepts */}
      <section aria-label="Carpool and neighbor support" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="an-card p-6 space-y-2.5">
          <h3 className="text-base font-bold text-[var(--an-ink)]">School-Run Carpool Coordination</h3>
          <p className="text-xs text-[var(--an-ink-secondary)] leading-relaxed">
            Grouping 3–4 nearby families for school drop-offs cuts morning cold-start exhaust near school gates—when thermal inversions are strongest. Keep vehicle climate on “Recirculate” and turn off engines while waiting.
          </p>
        </div>
        <div className="an-card p-6 space-y-2.5">
          <h3 className="text-base font-bold text-[var(--an-ink)]">Vulnerable Neighbor Check-In</h3>
          <p className="text-xs text-[var(--an-ink-secondary)] leading-relaxed">
            During AQI &gt; 150 episodes, offer to pick up groceries or prescriptions for elderly or asthmatic neighbors so they can stay indoors during morning and evening smog peaks.
          </p>
        </div>
      </section>

      {/* Multilingual Neighborhood Advisory */}
      <section aria-label="Multilingual neighborhood advisory" className="an-card p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[var(--an-ink)]">Shareable Neighborhood Air Advisory</h3>
            <p className="text-xs text-[var(--an-ink-muted)] mt-0.5">
              Generates a clear, local-language summary for community bulletin boards or family chats.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleGenerateAdvisory()}
            disabled={isGenerating}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0f766e] hover:bg-[#115e59] text-white disabled:opacity-50 cursor-pointer"
          >
            {isGenerating ? 'Drafting…' : 'Draft Advisory'}
          </button>
        </div>

        {advisory && (
          <div
            role="alert"
            aria-live="assertive"
            className="p-4 rounded-xl bg-[var(--an-amber-soft)] border border-amber-300 dark:border-amber-800 text-sm text-[var(--an-ink)]"
          >
            {advisory}
          </div>
        )}
      </section>
    </div>
  );
});
