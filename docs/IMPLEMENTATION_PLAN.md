# Implementation Plan — Taaji Hawa

1. **Design System & Identity**: Warm off-white canvas (`#faf8f5`), deep navy ink (`#172133`), sage-teal accent (`#0f766e`), and WCAG 2.2 AA contrast & reduced-motion support.
2. **Domain Models & Pure Compute**: `src/types/airnest.ts` and `src/lib/airQualityMath.ts`.
3. **Client Services**: `airQualityClient.ts` (Open-Meteo), `aiAssistantClient.ts` (Gemini + deterministic fallback), and `storageService.ts`.
4. **Views & Components**: `TopNav`, `HouseholdProfileModal`, `TodayView`, `IndoorView`, `ImpactView`, and `CommunityView`.
5. **Automated Verification**: `airQualityMath.test.ts`, `rendering.test.tsx`, `dom.test.tsx`, Oxlint, and Vite production build.
