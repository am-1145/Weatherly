# Product Requirements Document — AirNest

## 1. Product Identity & Vision
**AirNest** is an intelligent, trustworthy clean-air companion that helps families and communities navigate severe winter smog and urban air pollution through personalized daily decisions, low-cost indoor air improvements, and sustainable low-emission habits.

## 2. Core User Personas
1. **Caregiver / Parent:** Needs clear, jargon-free guidance on whether children or elderly relatives can go outside, when to open windows, and how to clean indoor air on a tight budget.
2. **Urban Commuter:** Needs practical low-exposure, low-emission commute trade-offs tailored to current air quality.
3. **Community Organizer / Neighbor:** Wants privacy-safe collective challenges, carpool coordination concepts, and multilingual emergency advisories.

## 3. Functional Requirements

### FR-01: Personalized Household Onboarding & Profile
- Collect neighborhood/city, household size, vulnerable members (children, elderly, respiratory sensitivity), home type & room size, commuting options, outdoor preferences, and budget tier (`free`, `low`, `moderate`).
- Every optional field can be skipped; sensible defaults ensure immediate usability.
- Persisted locally in browser storage with safe parsing; editable anytime.

### FR-02: Live Environmental Briefing & Data Provenance
- Fetch current air quality (AQI, PM2.5, PM10, NO2, O3) and weather (temperature, wind speed, boundary-layer inversion risk) from Open-Meteo Air Quality & Weather APIs via the backend.
- Support city/neighborhood search via Open-Meteo Geocoding API plus preset smog-affected cities.
- Display explicit provenance badges: **Externally Sourced (Open-Meteo)**, **Calculated Estimate**, or **Illustrative Fallback** (when offline/unavailable) with timestamp. Never fabricate live readings.

### FR-03: AI-Powered Daily Decision Assistant
- Answer practical family questions (quick-select prompts + sanitized custom questions):
  - Morning walk safety, window ventilation timing, child outdoor play, safest practical commute, zero-cost indoor air hacks, household emission reductions.
- Every response must return a validated, structured 8-part format:
  1. Direct Recommendation
  2. Reasoning
  3. Environmental Context
  4. Expected Benefit
  5. Cost or Effort
  6. Practical Alternative
  7. Data Source & Freshness
  8. Limitations / Uncertainty

### FR-04: Smart Household Action Planner
- Generate practical, household-aware tasks grouped by **Morning**, **Afternoon**, **Evening**, and **Night**.
- Users can toggle task completion, view daily completion progress, and filter or regenerate tasks when conditions or household settings change.

### FR-05: Indoor Clean-Air Improvement Advisor
- Room-specific guidance (Bedroom/Nursery, Living Room, Kitchen) with cooking & dust prevention tips and inversion-aware window ventilation windows.
- Interactive Room Ventilation & Filtration Calculator (room area, ceiling height, purifier/DIY CADR) computing volume, Air Changes per Hour (ACH), and 80% clearance time.
- Budget-conscious options (`$0 Habits`, `~$40 DIY Box-Fan Filter`, `Commercial HEPA`) with expected benefit, limitations, estimated cost, and maintenance requirements. Explicitly state that DIY solutions reduce particulates but do not eliminate all health risks.

### FR-06: Environmental Impact & Personal Progress
- Track completed household actions and sustainable commute/energy choices.
- Show estimated avoided CO2 (kg), avoided vehicle km, and estimated exposure reduction, clearly distinguishing **Externally Sourced**, **Calculated Estimates**, and **Illustrative Simulations**.

### FR-07: Privacy-First Community Intelligence
- Neighborhood clean-air challenges, carpool coordination concepts, vulnerable neighbor check-ins, and educational resources.
- Never expose personal household data publicly.
- Multilingual emergency advisory generator (English, Hindi, Arabic with RTL, Spanish).

## 4. Non-Functional Requirements
- **Accessibility:** WCAG 2.2 Level AA (semantic landmarks, keyboard navigation, visible focus, skip-to-content, `.sr-only` chart/SVG twins, `prefers-reduced-motion`, 4.5:1+ contrast).
- **Security:** Server-side API keys, strict input validation & sanitization, prompt injection defense, rate limiting, Helmet CSP, safe error responses (CWE-209), zero leaked credentials.
- **Performance:** Code-split routes/views, lightweight native SVGs (no heavy chart libraries), LRU response caching, <100 kB core gzipped JS.

