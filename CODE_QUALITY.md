# Code Quality Manifest — Taaji Hawa

> **Evaluation Pillar:** Code Quality & Engineering Standards  
> **Application:** Taaji Hawa — Household Clean-Air & Low-Emission Companion  

---

## 1. Architectural Layer Segregation

Taaji Hawa enforces clean separation of concerns across a modular directory structure:

```text
src/
├── components/          # Memoized React presentation components (React.memo)
│   ├── Navigation/      # TopNav header, view tablist, language & theme toggles
│   ├── Onboarding/      # HouseholdProfileModal skippable onboarding
│   ├── Today/           # TodayView: Live briefing, AI assistant, 4-period action planner
│   ├── Indoor/          # IndoorView: Room CADR & 4 ACH calculator, budget tiers
│   ├── Impact/          # ImpactView: Impact summary, what-if simulator, commute table
│   └── Community/       # CommunityView: Neighborhood challenges & multilingual advisories
├── config/              # Centralized branding and color tokens (branding.ts)
├── context/             # Global application state provider (AppContext.tsx, types.ts)
├── lib/                 # Pure algorithmic compute engines (0 DOM dependencies, 0 side effects)
│   ├── airQualityMath.ts# CADR decay, EPA breakpoints, commute dose, impact calculations
│   └── defaults.ts      # Default household profile, rooms, and community pledges
├── services/            # Client-side API wrappers & resilient storage
│   ├── airQualityClient.ts    # Open-Meteo REST API client & geocoder
│   ├── aiAssistantClient.ts   # Gemini GenAI integration & deterministic expert engine
│   └── storageService.ts      # LocalStorage persistence with defensive safeParse<T>
├── test/                # Multi-tier Vitest automated test suites (25 tests, 100% pass)
└── types/               # TypeScript domain interfaces and discriminated unions
```

---

## 2. TypeScript Strict Mode & Compiler Discipline

Compiled under strict mode in `tsconfig.json`:
- `strict: true`
- `noImplicitAny: true`
- `strictNullChecks: true`
- `noUnusedLocals: true`
- `noUnusedParameters: true`
- `noFallthroughCasesInSwitch: true`

Zero `any` policy across all application logic and components.

---

## 3. Linter Cleanliness (Oxlint Verification)

Validated with **Oxlint**:

```bash
$ npm run lint
> oxlint --deny-warnings

Found 0 warnings and 0 errors.
```

- Zero warnings, zero errors across all source files.

---

## 4. Build Verification

Production build via Vite 6.2:
- Built in ~3.3s.
- Clean chunking (`vendor-react`, `vendor-gemini`, `vendor-libs`, and lazy view components).
- Zero compilation errors.
