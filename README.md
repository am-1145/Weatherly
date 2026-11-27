# Taaji Hawa — Household Clean-Air & Low-Emission Companion

Empowering families and urban communities to navigate severe winter smog and urban air pollution with personalized daily decisions, budget-conscious indoor air hacks, and sustainable low-emission routines.

---

## 1. Overview & Architecture

**Taaji Hawa** is a 100% frontend-first public-health companion designed around the household. It pairs live regional air quality data from Open-Meteo with an intelligent Gemini GenAI & Deterministic Decision Engine to provide transparent, explainable recommendations tailored to household size, vulnerabilities, room dimensions, and budget.

### Key Modules

1. **Personalized Household Profile (`HouseholdProfileModal`)**: Captures city/neighborhood, household size, vulnerable members (children, elderly, respiratory sensitivity), housing type, primary room size, transport options, and clean-air budget tier (`free`, `low`, `moderate`).
2. **Today's Clean-Air Briefing (`TodayView`)**: Queries Open-Meteo Air Quality & Weather APIs directly from the browser, displaying explicit provenance badges (`Live External Feed` or `Illustrative Fallback`) and 7-hour trend sparklines with `.sr-only` screen-reader twins.
3. **AI Daily Decision Assistant (`aiAssistantClient`)**: Answers practical family questions with an 8-part structured response (Recommendation, Reasoning, Environmental Context, Practical Alternative, Expected Benefit, Cost/Effort, Data Source & Freshness, Honest Limitations). Supports optional `VITE_GEMINI_API_KEY` or session key with a built-in deterministic fallback.
4. **Smart Household Action Planner (`TodayView`)**: 4-period daily tasks (Morning, Afternoon, Evening, Night) with interactive completion tracking.
5. **Indoor Clean-Air Advisor (`IndoorView`)**: Interactive room CADR & 4 ACH calculator, budget-conscious filtration options (`$0` habits, `~$40` DIY MERV-13 box-fan filter, commercial HEPA) with honest limitations, and cooking/ventilation guidance.
6. **Impact & Commute Advisor (`ImpactView`)**: Tracks estimated CO2 avoided, vehicle km avoided, and exposure reduction, clearly separating Calculated Estimates from Illustrative Simulations.
7. **Privacy-First Neighborhood Hub (`CommunityView`)**: Neighborhood clean-air challenges, carpool concepts, and multilingual air advisories (EN, HI, AR with RTL, ES) without exposing personal household data.

---

## 2. Getting Started

```bash
npm install
cp .env.example .env   # Optional: add VITE_GEMINI_API_KEY
npm run dev
```

### Verification Commands

```bash
npm run test:run
npm run lint
npm run build
```
