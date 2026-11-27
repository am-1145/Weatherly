# 🏡 AirNest — Intelligent Household Clean-Air & Low-Emission Companion

> **Empowering families and urban communities to navigate severe winter smog and urban air pollution with personalized daily decisions, budget-conscious indoor air hacks, and sustainable low-emission routines.**

---

## 1. Product Identity & Problem Alignment

### Problem Statement
During severe winter smog episodes and industrial stagnation events, cold nocturnal air creates ground-level **thermal inversions**, trapping fine particulate matter (PM2.5, PM10) and toxic combustion gases in the human breathing zone. Families with children, elderly relatives, and respiratory sensitivities struggle to balance outdoor activities, window ventilation, and daily commutes without incurring acute lung exposure or unintentional indoor contamination.

### AirNest’s Solution
**AirNest** is a 100% frontend-first, calm public-health companion designed around the household rather than a generic telemetry monitor. It pairs **live regional air quality data from Open-Meteo** with an intelligent **Gemini GenAI & Deterministic Decision Engine** to provide transparent, explainable recommendations tailored to household size, vulnerabilities, room dimensions, and budget.

---

## 2. Information Architecture & Key Features

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        AIRNEST APPLICATION SHELL                       │
│                                                                        │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │ TopNav: Brand • Location Pill • Language • Contrast • Theme    │   │
│   └────────────────────────────────────────────────────────────────┘   │
│                                │                                       │
│          ┌─────────────────────┼─────────────────────┐                 │
│          ▼                     ▼                     ▼                 │
│   ┌──────────────┐      ┌──────────────┐      ┌──────────────┐         │
│   │  Today View  │      │ Indoor View  │      │ Impact View  │         │
│   │ • Live AQ    │      │ • Room CADR  │      │ • Provenance │         │
│   │ • AI Decision│      │ • 4 ACH Calc │      │ • What-If    │         │
│   │ • 4-Period   │      │ • Budget Tier│      │ • Commute    │         │
│   │   Action Plan│      │ • Habits     │      │   Comparison │         │
│   └──────────────┘      └──────────────┘      └──────────────┘         │
│                                │                                       │
│                                ▼                                       │
│                         ┌──────────────┐                               │
│                         │Community View│                               │
│                         │• Challenges  │                               │
│                         │• Carpool Idea│                               │
│                         │• Multilingual│                               │
│                         └──────────────┘                               │
│                                │                                       │
│                                ▼                                       │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │ HouseholdProfileModal: Location • Health Sensitivity • Budget  │   │
│   └────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────┘
```

### Feature Modules

#### 1. Personalized Household Profile & Onboarding
- Captures location/neighborhood, household size, vulnerable members (children, elderly, asthma/respiratory sensitivity), housing type, primary room size, and clean-air budget tier (`free`, `low`, `moderate`).
- Skippable with instant defaults; editable at any time.

#### 2. Today's Clean-Air Briefing & Transparent Data Provenance
- Directly queries Open-Meteo Air Quality & Weather APIs (no backend required).
- Unambiguously labels data with provenance badges: **Live External Feed** (`Open-Meteo`), **Calculated Estimate**, or **Illustrative Fallback** (with timestamp). Never fabricates live readings.
- Renders 7-hour trend sparklines paired with `.sr-only` text twins for screen readers.

#### 3. AI-Powered Daily Decision Assistant
- Answers practical questions (morning walk safety, window opening times, child outdoor play, low-cost indoor hacks, sustainable commuting).
- Every response returns a structured 8-part format:
  1. Direct Recommendation
  2. Why this was recommended (Reasoning)
  3. Environmental Context
  4. Practical Alternative
  5. Expected Benefit
  6. Cost or Effort
  7. Data Source & Freshness
  8. Honest Limitations / Uncertainty
- Supports Google Gemini API key (`VITE_GEMINI_API_KEY` or session storage) with automatic deterministic fallback.

#### 4. Smart Household Action Planner
- Generates 4-period daily tasks (**Morning**, **Afternoon**, **Evening**, **Night**) factoring in boundary-layer inversion timing (e.g. keeping windows closed during morning calm hours, using midday dispersion windows).
- Tracks interactive checkbox completion and daily progress percentage.

#### 5. Indoor Clean-Air Improvement Advisor
- Interactive CADR & room mass balance calculator (room area, ceiling height, filter CADR) calculating room volume, Air Changes per Hour (ACH), and 80% particle clearance time.
- Clear budget tiers: **$0 Daily Habits**, **~$40 DIY Box-Fan Filter (Corsi-Rosenthal)**, and **Commercial True-HEPA**.
- Explicitly communicates that DIY solutions reduce particulates but do not eliminate all health risks.

#### 6. Environmental Impact & Commute Mode Comparison
- Tracks estimated avoided CO2 (kg), avoided vehicle kilometers, and personal exposure reduction.
- Strictly separates **Calculated Estimates**, **Heuristic Estimates**, and **Illustrative Simulations**.
- Interactive **What-If Weekly Commute Simulator** and multi-modal travel exposure comparison table.

#### 7. Privacy-First Neighborhood Intelligence
- Neighborhood clean-air challenges (school-run carpooling, zero open burning, morning wet-sweeping, vulnerable neighbor check-ins).
- Never leaks or shares household data.
- Multilingual emergency air advisory generator (English, Hindi, Arabic with RTL, Spanish).

---

## 3. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | React 19 | Fast declarative UI rendering |
| **Language** | TypeScript 5.7 (Strict) | Compile-time safety and type guards |
| **Styling** | Tailwind CSS v4 | Warm editorial design system (`#faf8f5` canvas, `#172133` ink, `#0f766e` accent) |
| **Build Tool** | Vite 6.2 | Fast HMR, code splitting, and single-command production build |
| **Air Quality Feed** | Open-Meteo REST API | Live regional AQI, PM2.5, PM10, temperature, and wind speed |
| **GenAI Engine** | Google Gemini 2.0 Flash | Structured client-side inference with deterministic fallback |
| **Linter** | Oxlint | Strict static analysis (zero warnings, zero errors) |
| **Test Runner** | Vitest + JSDOM | Unit and component interaction test suite |

---

## 4. Getting Started

### Prerequisites
- Node.js `v20+` or `v22+`
- npm `10+`

### Installation
```bash
# Clone or navigate to the repository
cd Weatherly

# Install dependencies
npm install
```

### Environment Configuration (Optional)
To enable live Google Gemini AI inference, copy `.env.example` to `.env` and provide your key:
```bash
cp .env.example .env
# Edit .env with your VITE_GEMINI_API_KEY
```
*Note: If no API key is provided, AirNest operates seamlessly using its built-in deterministic expert guidance engine.*

### Running the Application
```bash
# Start Vite development server
npm run dev

# Open http://localhost:5173 in your browser
```

### Verification & Testing
```bash
# Run unit and component test suite
npm run test:run

# Run static code linter
npm run lint

# Build production bundle
npm run build
```

---

## 5. Accessibility (WCAG 2.2 Level AA)
- **Semantic HTML5 Landmarks:** `<header role="banner">`, `<main id="main-content">`, `<nav aria-label="...">`, `<footer role="contentinfo">`.
- **Keyboard Traversal:** Visible focus rings (`focus-visible`), skip-to-content anchor, arrow-key navigation for tablists, and `Escape` key handlers for modals/drawers.
- **Twin Representation:** All data visualizations and SVG trends include screen-reader text twins (`.sr-only`).
- **Contrast & Motion:** High-contrast toggle and `prefers-reduced-motion` support built into CSS.

---

## 6. License
MIT License. Built for public-health resilience and community clean air.
