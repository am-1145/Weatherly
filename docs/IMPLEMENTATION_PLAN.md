# Implementation Plan — AirNest

## Phase 1: Foundation, Cleanup & Design System
1. Install `@testing-library/dom` so all existing test suites can execute; remove unused `firebase` dependency if not needed (or decouple it from bundle) and clean leftover `familytreehub2025` references.
2. Update `index.html`, `src/index.css`, and `src/config/branding.ts` with the **AirNest** identity, warm off-white palette (`#FAF8F5`), deep navy ink (`#172133`), sage-teal (`#0F766E`), and warm amber/terracotta status tokens.
3. Define clean TypeScript domain models in `src/types/` for `HouseholdProfile`, `EnvironmentalSnapshot` (with `dataSource` & `fetchedAt`), `AssistantDecision`, `DailyActionTask`, `RoomAdvisorConfig`, `ImpactSummary`, and `CommunityChallenge`.

## Phase 2: Backend Services & GenAI Integration
1. Build `server/airQualityService.ts` integrating Open-Meteo Geocoding + Air Quality + Weather APIs with caching, timeout, and explicit fallback labeling.
2. Upgrade `server/validators.ts` to validate `HouseholdProfile`, `EnvironmentalSnapshot`, and sanitized user questions.
3. Upgrade `server/aiService.ts` to provide:
   - `getAiDecision(question, household, environment, language)` returning the validated 8-part `AssistantDecision`.
   - `getAiDailyPlan(household, environment, language)` returning Morning/Afternoon/Evening/Night `DailyActionTask[]`.
   - `getEmergencyAdvisoryText(environment, language)` for multilingual community advisories.
4. Wire `/api/geocode`, `/api/air-quality`, `/api/assistant`, `/api/daily-plan`, and `/api/emergency-advisory` in `server.ts`.

## Phase 3: Pure Compute & State Management
1. Extend `src/lib/compute/` with household impact calculations (`calculateHouseholdImpact`), budget-aware IAQ recommendations, and preserve all existing EPA/CADR/commute/inversion math.
2. Implement `AppContext` (household profile, onboarding state, live environmental snapshot, daily action completion, rooms, impact log, community challenges, language/RTL, high-contrast/reduced-motion support).

## Phase 4: Frontend Views & Components
1. **Navigation Shell**: Clean top bar on desktop + responsive mobile drawer, skip-to-content link, language & theme/contrast controls, and Household Profile trigger.
2. **Onboarding / Household Profile Modal**: Step-by-step skippable setup (Location, Household & Sensitivity, Home & Commute, Budget).
3. **Today View**: Live Air Briefing (with Data Source & Freshness badge + accessible `.sr-only` breakdown), AI Daily Decision Assistant (quick prompts + custom input + 8-part structured card), and Smart Household Action Planner (Morning/Afternoon/Evening/Night with completion tracking).
4. **Indoor View**: Room-by-Room Advisor, Interactive CADR/Ventilation Calculator, Budget-Conscious Filter Options (with honest limitations), and Cooking/Window Guidance.
5. **Impact View**: Personal Progress & Avoided Emissions/Exposure (clearly separating measured, calculated, and simulated), Commute Mode Comparison, and What-If Simulation Sliders.
6. **Community View**: Privacy-First Neighborhood Challenges, Carpool Concepts, Vulnerable Neighbor Check-ins, and Multilingual Emergency Advisory Generator.

## Phase 5: Testing, Accessibility & Verification
1. Write/update Vitest unit, component, integration, and API tests (`aqiBreakpoints`, `aqiCommute`, `aqiIaq`, `api`, `rendering`, `dom`, `household`).
2. Run `npm run lint`, `npm run test:run`, `npm run build`, and verify zero TypeScript/lint/test/build errors.
3. Update `README.md`, `SECURITY.md`, `ACCESSIBILITY.md`, `TESTING.md` to reflect AirNest accurately.

