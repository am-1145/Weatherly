# Project Audit — Reference Repository (`BreatheWay`)

## 1. Executive Summary
The reference repository (`Prompt-Wars-Challenge-6`, branded **BreatheWay**) is a React 19 + TypeScript + Express 5 + Tailwind CSS v4 application addressing urban winter smog. While its engineering baseline has strong deterministic compute utilities and clean Express middleware, it behaves primarily as a **simulated hyperlocal telemetry dashboard** rather than a trustworthy, household-centered clean-air companion.

## 2. Baseline Verification Results (Observed)
- **Lint (`npm run lint`):** `oxlint --deny-warnings` passed with 0 warnings and 0 errors across 82 files.
- **Tests (`npm run test:run`):** 4 of 7 test files passed (56 unit & API tests). **3 test files failed** (`dom.test.tsx`, `rendering.test.tsx`, `routing.test.ts`) due to missing `@testing-library/dom` dependency in `package.json`.
- **Build (`npm run build`):** Succeeded (`tsc -b && vite build`), producing `dist/assets/vendor-firebase-B9BktQ80.js` (706.13 kB) for an optional auth modal.

## 3. Architecture & Feature Assessment

| Area | What Already Works | Needs Improvement / Redesign |
|---|---|---|
| **Pure Compute (`src/lib/compute/`)** | EPA PM2.5 AQI breakpoints, room volume/CADR mass-balance math, inversion lapse rate logic, and exposure dose formulas are well-tested and side-effect-free. | Needs clearer separation between deterministic calculations and illustrative estimates; add household impact & budget-tier calculators. |
| **Backend (`server.ts`, `server/*`)** | Express 5 with Helmet CSP, CORS allowlist, 15 KB JSON limit, rate limiting, SHA-256 LRU cache, and safe CWE-209 error handler. | `ALLOWED_ORIGINS` contains leftover `familytreehub2025.firebaseapp.com`; Gemini prompt lacks strict schema validation, timeout handling, and structured 8-part explainability; no real external air-quality API integration. |
| **Data & Trustworthiness** | LocalStorage persistence via `safeParse<T>()`. | Relies on hardcoded `DEFAULT_ZONES` and manual "Simulate Smog Spike" buttons without live external data or clear source/freshness labeling. |
| **Firebase (`src/services/firebase.ts`)** | Resilient try/catch initialization. | Hardcoded fallback API keys/project ID (`familytreehub2025`); adds 706 kB to bundle for an optional login modal not required by the core product. |
| **UI/UX & Product IA** | Dual light/dark theme, `.sr-only` text twins for SVGs, skip-to-content link, RTL support. | "Cyber Oceanic Aurora" dark/neon glassmorphism aesthetic feels like an engineering telemetry console rather than a calm, family-friendly health product. 5-tab layout (`Air Telemetry`, `Routine Optimizer`, `Transit`, `IAQ`, `Community`) lacks household onboarding, interactive daily action planning, and practical AI decision Q&A. |
| **Dependencies & Security** | `helmet`, `express-rate-limit`, `oxlint`. | `npm install` reported 7 vulnerabilities (2 critical, 4 high, 1 moderate) and missing `@testing-library/dom`. |

## 4. Transformation Strategy
1. **Rebrand & Redesign:** Launch **AirNest**, a warm, calm, editorial public-health companion (`#FAF8F5` canvas, `#172133` navy ink, `#0F766E` sage-teal accent).
2. **Real Environmental Data + Honest Fallbacks:** Integrate server-side Open-Meteo Air Quality & Geocoding APIs with explicit **Data Source & Freshness** badges (`Live External API`, `Calculated Estimate`, `Illustrative Fallback`).
3. **Household-First Experience:** Replace static persona cards with a skippable **Household Profile Onboarding**, an **AI Daily Decision Assistant**, an interactive **Morning/Afternoon/Evening/Night Action Planner**, a **Budget-Aware Indoor Air Advisor**, **Impact & Progress Tracking**, and **Privacy-First Community Intelligence**.
4. **Bundle & Security Cleanup:** Remove unused Firebase bloat and leftover `familytreehub2025` references, add `@testing-library/dom`, enforce AI response validation & timeouts, and maintain WCAG 2.2 AA compliance.

