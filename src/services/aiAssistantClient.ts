// ============================================================
// src/services/aiAssistantClient.ts
// Frontend-only GenAI & Deterministic Decision Engine
// Zero bundled API keys; optional user-provided session key (BYOK)
// with strict input sanitization, schema validation & fallback
// ============================================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import type {
  AssistantDecision,
  DailyActionPlanResponse,
  DailyActionTask,
  EnvironmentalSnapshot,
  HouseholdProfile,
  Language,
} from '@/types';

const SESSION_KEY_STORAGE = 'taajihawa_session_gemini_key';
const AI_TIMEOUT_MS = 8500;
const GEMINI_MODELS = [
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_MODEL) || '',
  'gemini-3.5-flash',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
].filter((m, i, arr) => Boolean(m) && arr.indexOf(m) === i);

export function sanitizeUserText(text: unknown, maxLen = 400): string {
  if (typeof text !== 'string') return '';
  const controlCharPattern = new RegExp('[' + String.fromCharCode(0) + '-' + String.fromCharCode(31) + ']', 'g');
  return text.replace(controlCharPattern, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function getSessionGeminiKey(): string {
  if (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test') return '';
  const envKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || '';
  if (envKey && envKey !== 'your_gemini_api_key_here') return envKey;
  if (typeof window === 'undefined') return '';
  try {
    return sessionStorage.getItem(SESSION_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setSessionGeminiKey(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = key.trim();
    if (trimmed) {
      sessionStorage.setItem(SESSION_KEY_STORAGE, trimmed);
    } else {
      sessionStorage.removeItem(SESSION_KEY_STORAGE);
    }
  } catch {
    // Ignored in restricted storage contexts
  }
}

async function generateWithTimeout(apiKey: string, prompt: string): Promise<string> {
  const client = new GoogleGenerativeAI(apiKey);
  let lastErr: unknown;

  for (const modelName of GEMINI_MODELS) {
    const model = client.getGenerativeModel({ model: modelName });
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([
        model.generateContent(prompt),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('Gemini request timed out')), AI_TIMEOUT_MS);
        }),
      ]);
      return result.response.text();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
      // Try next fallback model on 404, 429, 500, 503, or transient availability errors
      const shouldTryNext =
        msg.includes('404') ||
        msg.includes('not found') ||
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('429') ||
        msg.includes('unavailable') ||
        msg.includes('overloaded');
      if (!shouldTryNext) {
        throw err;
      }
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error('No available Gemini model succeeded');
}

function formatVulnerabilitySummary(household: HouseholdProfile): string {
  const flags: string[] = [];
  if (household.hasChildren) flags.push('children');
  if (household.hasElderly) flags.push('elderly adults');
  if (household.hasRespiratorySensitivity) flags.push('respiratory/asthma sensitivity');
  return flags.length > 0 ? flags.join(', ') : 'general adult household';
}

function buildDataSourceNote(env: EnvironmentalSnapshot): string {
  const timeStr = new Date(env.fetchedAt || Date.now()).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  return env.isFallback
    ? `Illustrative fallback baseline (live feed unavailable at ${timeStr})`
    : `${env.sourceLabel} (fetched ${timeStr})`;
}

export function buildDeterministicDecision(
  rawQuestion: string,
  household: HouseholdProfile,
  env: EnvironmentalSnapshot
): AssistantDecision {
  const question = sanitizeUserText(rawQuestion, 400) || 'What is the safest daily routine for my household today?';
  const qLower = question.toLowerCase();
  const vulnerable = household.hasChildren || household.hasElderly || household.hasRespiratorySensitivity;
  const highSmog = env.aqi >= 150;
  const moderateSmog = env.aqi >= 100 && env.aqi < 150;
  const dataSourceAndFreshness = buildDataSourceNote(env);
  const vulnText = formatVulnerabilitySummary(household);

  let recommendation = '';
  let reasoning = '';
  let expectedBenefit = '';
  let costOrEffort = '';
  let practicalAlternative = '';

  if (qLower.includes('window') || qLower.includes('ventilat')) {
    if (env.inversionRisk || highSmog) {
      recommendation =
        'Keep exterior windows closed during morning and evening; only air out briefly between 13:30 and 15:30 if indoor air feels stale.';
      reasoning = `Current AQI is ${env.aqi} (${env.category}) with ${
        env.inversionRisk ? 'active thermal inversion trapping pollutants near ground level' : 'elevated PM2.5'
      } (${env.pm25} µg/m³). Opening windows in calm morning air pulls outdoor smog indoors.`;
      expectedBenefit = 'Prevents sharp indoor PM2.5 spikes while allowing brief midday CO2 dilution.';
      costOrEffort = '$0 — timing adjustment only.';
      practicalAlternative =
        'Run kitchen/bath exhaust fans briefly during cooking and seal visible door drafts with a rolled towel.';
    } else {
      recommendation = 'Ventilate for 15–20 minutes during midday (12:00–16:00) using cross-breeze.';
      reasoning = `AQI is ${env.aqi} (${env.category}) with wind at ${env.windSpeedKmh} km/h, which supports healthier air exchange.`;
      expectedBenefit = 'Clears indoor CO2 and cooking fumes without bringing in heavy particulate loads.';
      costOrEffort = '$0 — 15 minutes of cross-ventilation.';
      practicalAlternative = 'If traffic is heavy outside your street, open windows facing away from the road.';
    }
  } else if (qLower.includes('walk') || qLower.includes('outdoor') || qLower.includes('play') || qLower.includes('child')) {
    if (highSmog || (vulnerable && moderateSmog)) {
      recommendation = `Postpone vigorous outdoor play or morning walks; limit essential outdoor errands to 13:00–15:30 with well-fitted N95/KF94 masks for ${vulnText}.`;
      reasoning = `At AQI ${env.aqi} (PM2.5: ${env.pm25} µg/m³), ${
        env.inversionRisk
          ? 'cold morning air traps exhaust at breathing height, especially affecting children and sensitive lungs.'
          : 'ambient particulate levels can irritate airways during deep breathing.'
      }`;
      expectedBenefit = 'Substantially lowers inhaled fine-particulate dose compared to peak morning/evening hours.';
      costOrEffort = 'Low effort — shift schedule and use certified particulate masks if needed.';
      practicalAlternative =
        'Move active play indoors with gentle stretching, and use the afternoon window for short, low-exertion outdoor breaks.';
    } else {
      recommendation = 'Short outdoor walks and play are reasonable today, preferably away from busy roads.';
      reasoning = `AQI is ${env.aqi} (${env.category}) and wind (${env.windSpeedKmh} km/h) is dispersing ground emissions.`;
      expectedBenefit = 'Supports physical activity while keeping particulate intake modest.';
      costOrEffort = '$0 — choose quieter residential streets or parks.';
      practicalAlternative = 'Watch for cough or throat irritation in sensitive family members and head indoors if haze thickens.';
    }
  } else if (qLower.includes('commute') || qLower.includes('travel') || qLower.includes('school')) {
    const hasTransit = household.transportOptions.includes('metro') || household.transportOptions.includes('bus');
    recommendation = hasTransit
      ? 'Use enclosed electric transit (metro/rail or electric bus) and wear an N95/FFP2 mask on platform transfers.'
      : 'Coordinate a carpool or choose low-traffic residential routes rather than idling in congested corridors.';
    reasoning = `Subway/rail corridors and enclosed transit reduce roadside diesel exhaust exposure compared to walking or cycling along arterial roads when AQI is ${env.aqi}.`;
    expectedBenefit = 'Cuts both personal PM2.5 inhalation and per-person tailpipe emissions.';
    costOrEffort = 'Standard transit fare; avoids fuel and parking costs.';
    practicalAlternative = 'If driving is unavoidable, set cabin climate control to "Recirculate" and avoid idling outside schools.';
  } else if (qLower.includes('indoor') || qLower.includes('expensive') || qLower.includes('budget')) {
    recommendation =
      household.budgetTier === 'free'
        ? 'Focus on zero-cost habits: wet-mop floors instead of dry sweeping, always use a lid + exhaust when cooking, and seal window gaps.'
        : 'Build or run a low-cost box-fan MERV-13 filter (~$40 DIY) in the primary bedroom and pair it with wet-mopping and cooking exhaust.';
    reasoning = `Cooking smoke and resuspended household dust are major indoor PM2.5 sources in a ${household.approxRoomSqM} m² ${household.homeType}.`;
    expectedBenefit = 'Reduces indoor particulate buildup without requiring a $300+ commercial purifier.';
    costOrEffort =
      household.budgetTier === 'free'
        ? '$0 — daily habit changes.'
        : '~$35–$45 one-time materials; replace filters every 3–6 months.';
    practicalAlternative =
      'Designate one "clean-air room" (usually the sleeping room) where doors stay closed and filtration is concentrated.';
  } else {
    recommendation =
      'Prioritize low-exertion midday scheduling (13:00–15:30), wet-cleaning indoors, and shifting one solo car trip to transit or carpool today.';
    reasoning = `With AQI ${env.aqi} (${env.category}) in ${env.locationName} for a household of ${household.householdSize} (${vulnText}), combining personal protection with emission-cutting habits gives the strongest benefit.`;
    expectedBenefit = 'Lowers household exposure while reducing local combustion and traffic emissions.';
    costOrEffort = 'Low effort — routine timing and travel swaps.';
    practicalAlternative = 'Start with just two high-impact habits today: lid-on cooking with ventilation and avoiding dry sweeping.';
  }

  return {
    question,
    recommendation,
    reasoning,
    environmentalContext: `${env.locationName}${env.neighborhood ? ` (${env.neighborhood})` : ''}: AQI ${env.aqi} (${env.category}), PM2.5 ${env.pm25} µg/m³, Temp ${env.temperatureC}°C, Wind ${env.windSpeedKmh} km/h${env.inversionRisk ? ', Inversion Risk Active' : ''}.`,
    expectedBenefit,
    costOrEffort,
    practicalAlternative,
    dataSourceAndFreshness,
    limitations: env.isFallback
      ? 'Based on illustrative fallback baseline because live external air-quality data was unavailable. Verify local advisories before strenuous outdoor activity.'
      : 'Guidance combines regional model-assimilated air data with general public-health principles; it is not individualized medical advice.',
    confidence: env.isFallback ? 'low' : 'moderate',
    generatedBy: 'deterministic-fallback',
    generatedAt: Date.now(),
  };
}

function isValidDecisionPayload(raw: unknown): raw is Omit<AssistantDecision, 'question' | 'generatedBy' | 'generatedAt'> {
  if (typeof raw !== 'object' || raw === null) return false;
  const obj = raw as Record<string, unknown>;
  const required = [
    'recommendation',
    'reasoning',
    'environmentalContext',
    'expectedBenefit',
    'costOrEffort',
    'practicalAlternative',
    'dataSourceAndFreshness',
    'limitations',
  ];
  for (const key of required) {
    if (typeof obj[key] !== 'string' || obj[key].trim().length === 0) return false;
  }
  return obj.confidence === 'high' || obj.confidence === 'moderate' || obj.confidence === 'low';
}

export function buildDeterministicDailyPlan(
  household: HouseholdProfile,
  env: EnvironmentalSnapshot
): DailyActionPlanResponse {
  const vulnerable = household.hasChildren || household.hasElderly || household.hasRespiratorySensitivity;
  const highSmog = env.aqi >= 150;
  const useTransit = household.transportOptions.includes('metro') || household.transportOptions.includes('bus');

  const tasks: DailyActionTask[] = [
    {
      id: 'morning-seal',
      period: 'morning',
      title: env.inversionRisk ? 'Keep windows closed during morning inversion' : 'Check morning haze before opening windows',
      description: env.inversionRisk
        ? `Cold stagnant air (${env.windSpeedKmh} km/h wind) traps exhaust near the ground. Wait until midday solar warming before airing rooms.`
        : 'Delay cross-ventilation until midday if traffic is heavy outside.',
      impactLabel: 'Avoids morning PM2.5 spike',
      category: 'ventilation',
      completed: false,
      estimatedCo2SavedKg: 0,
      estimatedExposureReductionPct: 18,
    },
    {
      id: 'morning-commute',
      period: 'morning',
      title: useTransit ? 'Take metro/bus or carpool instead of solo driving' : 'Combine errands into one low-traffic trip',
      description: useTransit
        ? 'Enclosed electric transit reduces roadside diesel inhalation and cuts per-person tailpipe emissions.'
        : 'Fewer cold-start car trips significantly reduce neighborhood NO2 and PM2.5.',
      impactLabel: '~1.8 kg CO2 avoided (est.)',
      category: 'commute',
      completed: false,
      estimatedCo2SavedKg: 1.8,
      estimatedExposureReductionPct: 12,
    },
    {
      id: 'afternoon-window',
      period: 'afternoon',
      title: highSmog ? 'Short 15-min midday break with mask if needed' : 'Use 13:00–15:30 window for outdoor walk & quick airing',
      description: vulnerable
        ? 'Solar convection typically improves dispersion in early afternoon. Keep exertion gentle for children and elderly.'
        : 'Best daily window for outdoor errands and brief cross-ventilation.',
      impactLabel: 'Lowest daily smog concentration',
      category: 'outdoor',
      completed: false,
      estimatedCo2SavedKg: 0.2,
      estimatedExposureReductionPct: 15,
    },
    {
      id: 'evening-cooking',
      period: 'evening',
      title: 'Cook with pot lids on + exhaust fan running',
      description: 'Stovetop cooking can spike indoor PM2.5 above outdoor levels. Covering pots also saves cooking energy.',
      impactLabel: '~0.4 kg CO2 + cleaner kitchen air',
      category: 'indoor',
      completed: false,
      estimatedCo2SavedKg: 0.4,
      estimatedExposureReductionPct: 22,
    },
    {
      id: 'evening-neighbor',
      period: 'evening',
      title: 'Check in on a vulnerable neighbor or elderly relative',
      description: 'Remind them to keep bedroom doors closed and avoid evening outdoor errands during traffic peaks.',
      impactLabel: 'Community resilience',
      category: 'community',
      completed: false,
      estimatedCo2SavedKg: 0,
      estimatedExposureReductionPct: 5,
    },
    {
      id: 'night-bedroom',
      period: 'night',
      title:
        household.budgetTier === 'free'
          ? 'Wet-wipe bedroom surfaces & close door before sleep'
          : 'Run bedroom purifier/DIY filter 45 min before sleep',
      description:
        household.budgetTier === 'free'
          ? 'Damp dusting removes settled particles without kicking them back into the air.'
          : 'Pre-cleaning the sleeping room reduces overnight particulate exposure while you rest.',
      impactLabel: 'Cleaner 8-hour sleep environment',
      category: 'indoor',
      completed: false,
      estimatedCo2SavedKg: 0,
      estimatedExposureReductionPct: 20,
    },
  ];

  return {
    generatedAt: Date.now(),
    generatedBy: 'deterministic-fallback',
    summary: `Tailored for ${household.householdSize} ${household.householdSize === 1 ? 'person' : 'people'} (${formatVulnerabilitySummary(household)}) in ${household.locationName} at AQI ${env.aqi}.`,
    optimalOutdoorWindow: env.inversionRisk ? '13:00 – 15:30 (Brief, low exertion)' : '11:30 – 16:00',
    tasks,
    dataSourceNote: buildDataSourceNote(env),
  };
}

export const aiAssistantClient = {
  async askAssistant(
    rawQuestion: string,
    household: HouseholdProfile,
    env: EnvironmentalSnapshot,
    language: Language
  ): Promise<AssistantDecision> {
    const safeQuestion = sanitizeUserText(rawQuestion, 400);
    const apiKey = getSessionGeminiKey();

    if (apiKey && safeQuestion) {
      try {
        const prompt = `You are Taaji Hawa, a calm, practical household clean-air companion.
Answer using ONLY the provided household profile and environmental data. Never fabricate live AQI values.
Respond in language code "${language}".

<HOUSEHOLD>
Location: ${sanitizeUserText(household.locationName, 80)}, Size: ${household.householdSize}, Vulnerabilities: ${formatVulnerabilitySummary(household)}, Home: ${household.homeType} (~${household.approxRoomSqM} m²), Budget: ${household.budgetTier}, Transport: ${household.transportOptions.join(', ')}
</HOUSEHOLD>

<ENVIRONMENT>
AQI: ${env.aqi} (${env.category}), PM2.5: ${env.pm25}, PM10: ${env.pm10}, Temp: ${env.temperatureC}C, Wind: ${env.windSpeedKmh} km/h, Inversion: ${env.inversionRisk}, Source: ${buildDataSourceNote(env)}
</ENVIRONMENT>

<QUESTION>
${safeQuestion}
</QUESTION>

Return ONLY valid JSON:
{
  "recommendation": "...",
  "reasoning": "...",
  "environmentalContext": "...",
  "expectedBenefit": "...",
  "costOrEffort": "...",
  "practicalAlternative": "...",
  "dataSourceAndFreshness": "${buildDataSourceNote(env)}",
  "limitations": "...",
  "confidence": "high" | "moderate" | "low"
}`;

        const text = await generateWithTimeout(apiKey, prompt);
        const match = text.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]) as unknown;
          if (isValidDecisionPayload(parsed)) {
            return {
              question: safeQuestion,
              ...parsed,
              generatedBy: 'gemini',
              generatedAt: Date.now(),
            };
          }
        }
      } catch {
        // Fall through cleanly to deterministic engine
      }
    }

    return buildDeterministicDecision(safeQuestion, household, env);
  },

  async generateDailyPlan(
    household: HouseholdProfile,
    env: EnvironmentalSnapshot,
    _language: Language
  ): Promise<DailyActionPlanResponse> {
    return buildDeterministicDailyPlan(household, env);
  },

  async generateEmergencyAdvisory(env: EnvironmentalSnapshot, language: Language): Promise<string> {
    const apiKey = getSessionGeminiKey();
    if (apiKey) {
      try {
        const prompt = `Draft a concise 2-sentence neighborhood air-quality alert in language "${language}" for ${sanitizeUserText(env.locationName, 80)} (AQI ${env.aqi}, ${env.category}, PM2.5 ${env.pm25} µg/m³). Focus on keeping windows closed during calm hours, protecting children/elderly, and avoiding unnecessary idling or burning.`;
        const text = sanitizeUserText(await generateWithTimeout(apiKey, prompt), 600);
        if (text.length > 20) return text;
      } catch {
        // Fallback below
      }
    }

    return `Community Air Advisory for ${env.locationName}: Current AQI is ${env.aqi} (${env.category}, PM2.5 ${env.pm25} µg/m³). Keep windows closed during calm morning/evening hours, wear N95/KF94 masks for essential outdoor errands, avoid vehicle idling or waste burning, and check on elderly neighbors.`;
  },
};

