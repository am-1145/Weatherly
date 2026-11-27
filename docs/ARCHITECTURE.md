# Architecture — Taaji Hawa

Taaji Hawa is a 100% client-side React 19 + TypeScript + Tailwind CSS v4 application:

- **UI Layer (`src/components/`)**: `TopNav`, `HouseholdProfileModal`, `TodayView`, `IndoorView`, `ImpactView`, `CommunityView`.
- **State (`src/context/AppContext.tsx`)**: Manages household profile, live environmental snapshot, daily action plan, rooms, community challenges, theme, contrast, and language.
- **Services (`src/services/`)**:
  - `airQualityClient.ts`: Queries Open-Meteo Geocoding, Air Quality, and Weather REST APIs with 6s timeout, TTL caching, and honest `illustrative-fallback`.
  - `aiAssistantClient.ts`: Sanitizes user questions, optionally calls Google Gemini (`VITE_GEMINI_API_KEY` or session key) with strict JSON schema validation, and falls back to a deterministic household-aware engine.
  - `storageService.ts`: LocalStorage persistence with `safeParse<T>()`.
- **Pure Compute (`src/lib/airQualityMath.ts`)**: Side-effect-free EPA AQI classification, CADR/4 ACH mass balance, commute exposure/CO2 estimates, and household impact calculations.
