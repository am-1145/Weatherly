# Product Requirements — Taaji Hawa

1. **Household Onboarding & Profile**: Collect location/neighborhood, household size, vulnerable members, home type, room size, transport options, and budget tier (`free`, `low`, `moderate`). Skippable with sensible defaults.
2. **Live Environmental Briefing**: Fetch regional AQI, PM2.5, PM10, temperature, and wind speed from Open-Meteo with explicit provenance (`Live External Feed` vs `Illustrative Fallback`).
3. **AI Daily Decision Assistant**: Answer practical family questions with an 8-part structured response (Recommendation, Reasoning, Environmental Context, Practical Alternative, Expected Benefit, Cost/Effort, Data Source & Freshness, Limitations).
4. **Smart Household Action Planner**: Generate Morning/Afternoon/Evening/Night tasks with interactive completion tracking.
5. **Indoor Clean-Air Advisor**: Room CADR & 4 ACH calculator plus budget-tiered filtration options with honest limitations.
6. **Impact & Routine**: Track avoided CO2, vehicle km, and exposure reduction, clearly separating Calculated Estimates from Illustrative Simulations.
7. **Privacy-First Community**: Neighborhood challenges, carpool concepts, and multilingual advisories without exposing household data.
8. **Accessibility & Security**: WCAG 2.2 Level AA compliance, zero hardcoded secrets, and sanitized user inputs.
