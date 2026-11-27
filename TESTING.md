# Testing Standards & QA Automation Manifest — Taaji Hawa

> **Standard:** 100% Pass Rate Across Multi-Tier Automated Suites  
> **Application:** Taaji Hawa — Household Clean-Air & Low-Emission Companion  

---

## 1. Test Architecture

Taaji Hawa implements automated testing using **Vitest** configured with **JSDOM** and **Testing Library** (`@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/dom`):

```text
src/test/
├── setup.ts                 # Global jest-dom matchers extension
├── airQualityMath.test.ts   # Tier 1: Pure mathematical unit tests (12 tests)
├── rendering.test.tsx       # Tier 2: Layout & accessibility rendering tests (6 tests)
└── dom.test.tsx             # Tier 3: User interaction & event tests (7 tests)
```

---

## 2. Test Execution Results (Evidence-Backed)

Every test executes via `npm run test:run`:

```bash
$ npm run test:run
> vitest run

 ✓ src/test/airQualityMath.test.ts (12 tests)
 ✓ src/test/rendering.test.tsx (6 tests)
 ✓ src/test/dom.test.tsx (7 tests)

 Test Files  3 passed (3)
      Tests  25 passed (25)
   Duration  ~6.8s
```

### Verified Test Breakdown Table

| Test Suite | Scope | Tests | Coverage Scope | Status |
|---|---|---|---|---|
| `airQualityMath.test.ts` | Tier 1: Pure Mathematical Functions | 12 | EPA AQI classification, color hex mappings, CADR & 4 ACH mass balance, first-order particle clearance decay, commute exposure metrics, community offset tallying, and household impact calculations. | ✅ Passed |
| `rendering.test.tsx` | Tier 2: Component Layout & A11y | 6 | Semantic HTML landmarks (`<header>`, `<main>`, `<footer>`), active tab panels, `.sr-only` trend twins, and view-level rendering. | ✅ Passed |
| `dom.test.tsx` | Tier 3: User Interactions | 7 | View navigation, Household Profile modal open/skip/save, task completion checkbox toggling, quick-select questions, room area input updates, range slider changes, and community challenge toggles. | ✅ Passed |
| **TOTAL** | **Full Automated Verification Suite** | **25** | **Comprehensive System Reliability** | **✅ 100% Passing** |

---

## 3. How to Reproduce All Tests

```bash
# Execute automated test suite
npm run test:run

# Execute linter
npm run lint

# Execute production build
npm run build
```
