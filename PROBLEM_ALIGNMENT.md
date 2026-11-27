# Problem Statement Alignment & Requirements Traceability Matrix (RTM) — Taaji Hawa

> **Evaluation Pillar:** Problem Statement Alignment  
> **Challenge:** Urban Air Quality & Winter Smog Resilience  
> **Application:** Taaji Hawa — Household Clean-Air & Low-Emission Companion  

---

## 1. Problem Statement

> Create a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. The application should suggest low-emission daily routines, indoor air quality hacks, and sustainable alternatives tailored to their location and lifestyle, while clearly explaining the direct impact of their choices.

---

## 2. Requirements Traceability Matrix (RTM)

| Req ID | Original Problem Requirement | Target Persona | Taaji Hawa Implementation File | Status |
|---|---|---|---|---|
| **REQ-01** | Personalized household profile (location, members, home size, budget) | Caregivers / Families | `src/components/Onboarding/HouseholdProfileModal.tsx`, `src/types/Taaji Hawa.ts` | ✅ Verified |
| **REQ-02** | Live regional air quality and meteorological boundary-layer inversion detection | All Citizens | `src/services/airQualityClient.ts`, `src/components/Today/TodayView.tsx` | ✅ Verified |
| **REQ-03** | Transparent data provenance and freshness labeling (never fabricating live numbers) | Public Health Users | `src/components/Today/TodayView.tsx`, `src/services/airQualityClient.ts` | ✅ Verified |
| **REQ-04** | AI daily decision assistant answering practical family questions with 8-part explainability | Vulnerable Families | `src/services/aiAssistantClient.ts`, `src/components/Today/TodayView.tsx` | ✅ Verified |
| **REQ-05** | Smart household action planner (Morning, Afternoon, Evening, Night) with progress tracking | Caregivers / Commuters | `src/components/Today/TodayView.tsx`, `src/services/aiAssistantClient.ts` | ✅ Verified |
| **REQ-06** | Indoor clean-air improvement advisor with room CADR & 4 ACH calculator | Parents / Asthmatics | `src/components/Indoor/IndoorView.tsx`, `src/lib/airQualityMath.ts` | ✅ Verified |
| **REQ-07** | Budget-conscious filtration tiers (habit changes, DIY box-fan filter, HEPA) with honest limitations | Budget-Conscious Households | `src/components/Indoor/IndoorView.tsx` | ✅ Verified |
| **REQ-08** | Inversion-aware window ventilation and cooking emission prevention | Caregivers / Cooks | `src/components/Indoor/IndoorView.tsx`, `src/services/aiAssistantClient.ts` | ✅ Verified |
| **REQ-09** | Household environmental impact tracking with clear distinction between calculated vs simulated | Sustainable Commuters | `src/components/Impact/ImpactView.tsx`, `src/lib/airQualityMath.ts` | ✅ Verified |
| **REQ-10** | Multi-modal travel comparison (Metro, Electric Bus, EV, Cycling, Walking, Car) with dose & CO2 trade-offs | Commuters | `src/components/Impact/ImpactView.tsx`, `src/lib/airQualityMath.ts` | ✅ Verified |
| **REQ-11** | Privacy-first neighborhood clean-air challenges and carpool coordination concepts | Community Organizers | `src/components/Community/CommunityView.tsx`, `src/lib/defaults.ts` | ✅ Verified |
| **REQ-12** | Multilingual shareable community air advisory generator (English, Hindi, Arabic with RTL, Spanish) | Multilingual Citizens | `src/components/Community/CommunityView.tsx`, `src/context/AppContext.tsx` | ✅ Verified |
