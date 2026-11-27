# System Architecture — AirNest

## 1. High-Level Architecture

```text
┌──────────────────────────────────────────────────────────────────────┐
│                     CLIENT (React 19 + TypeScript)                   │
│                                                                      │
│  AppShell (Warm Editorial Shell, Top Nav + Mobile Drawer, Skip Link) │
│    ├── OnboardingWizard / HouseholdProfileModal                      │
│    ├── TodayView (Live Briefing + AI Decision Assistant + Planner)   │
│    ├── IndoorView (Room Advisor + CADR Calculator + Cooking/Windows) │
│    ├── ImpactView (Progress Tracker + Commute Advisor + Simulations) │
│    └── CommunityView (Challenges + Carpool + Multilingual Advisories)│
│                                                                      │
│  State: HouseholdContext + StorageService (safeParse<T>)             │
│  Compute: src/lib/compute/* (Pure deterministic EPA, IAQ, Impact)    │
└─────────────────────────────────┬────────────────────────────────────┘
                                  │ REST JSON (Same-origin /api/*)
                                  ▼
┌──────────────────────────────────────────────────────────────────────┐
│                  BACKEND GATEWAY (Express 5 / Node)                  │
│                                                                      │
│  Middleware: Helmet CSP │ CORS │ 15KB JSON Cap │ Rate Limiter        │
│  Routes:                                                             │
│    GET  /api/health              -> Service status & cache metrics   │
│    GET  /api/air-quality         -> Open-Meteo AQ + Weather proxy    │
│    GET  /api/geocode             -> Open-Meteo City/Neighborhood     │
│    POST /api/assistant           -> Structured 8-part AI Decision    │
│    POST /api/daily-plan          -> Household-aware 4-period planner │
│    POST /api/emergency-advisory  -> Multilingual community advisory  │
│                                                                      │
│  Services:                                                           │
│    • server/airQualityService.ts (Open-Meteo + honest fallback)      │
│    • server/aiService.ts         (Gemini + strict schema + timeout)  │
│    • server/validators.ts        (Type guards & injection sanitizer) │
│    • server/cache.ts             (SHA-256 LRU Cache, 100 entries)    │
└──────────────────────────────────────────────────────────────────────┘
```

## 2. Separation of Concerns
- **`src/lib/compute/`**: Pure, side-effect-free TypeScript functions for EPA AQI interpolation, thermal inversion risk evaluation, CADR/ACH room mass balance, commute exposure/CO2 trade-offs, and household impact estimates.
- **`server/airQualityService.ts`**: Fetches live air quality and weather from Open-Meteo (`air-quality-api.open-meteo.com`, `api.open-meteo.com`, `geocoding-api.open-meteo.com`) with 6s timeout, 5-minute in-memory caching, and explicit `source: 'open-meteo' | 'illustrative-fallback'` metadata.
- **`server/aiService.ts`**: Executes Google Gemini server-side with an 8-second `AbortController`/timeout wrapper, strict JSON extraction and runtime schema validation (`validateAssistantResponse`, `validateDailyPlanResponse`), and deterministic household-aware fallbacks when `GEMINI_API_KEY` is absent or unavailable.
- **`src/services/storageService.ts`**: Offline-first local persistence for household profile, daily action completion state, room configurations, and community pledges.

## 3. Security & Privacy Boundaries
- Zero API keys in client code (`VITE_` never holds secrets).
- Firebase SDK removed from client bundle (reduces bundle by ~700 kB and eliminates leftover third-party config).
- All user-entered questions and profile fields are sanitized (`sanitizeText`, control-char stripping, length caps) and delimited in prompts to mitigate prompt injection.
- Community features aggregate/display local or illustrative counts only—no personal household data leaves the browser except anonymous environmental/household-tier parameters sent to `/api/assistant` and `/api/daily-plan`.

