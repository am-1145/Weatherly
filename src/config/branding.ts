// ============================================================
// src/config/branding.ts
// Centralized Product Identity: AirNest
// Calm, family-friendly household clean-air companion
// ============================================================

export const BRANDING = {
  productName: 'AirNest',
  productNameShort: 'AirNest',
  suiteName: 'AirNest Household Clean-Air Companion',
  tagline: 'Practical daily decisions for healthier indoor air and lower-emission routines',
  companyName: 'AirNest Public Health Lab',
  version: '1.0.0',
  supportEmail: 'hello@airnest.app',

  standards: [
    { label: 'WCAG 2.2 AA', tooltip: 'Accessible contrast, keyboard navigation, and screen-reader twins' },
    { label: 'EPA AQI Scale', tooltip: 'Standardized PM2.5 breakpoint conversions' },
    { label: 'Open-Meteo + Fallback', tooltip: 'External air-quality feed with transparent provenance' },
    { label: 'Server-Side Gemini', tooltip: 'Structured, household-aware guidance with deterministic fallback' },
  ],

  colors: {
    canvas: '#faf8f5',
    surface: '#ffffff',
    surfaceMuted: '#f3efe8',
    ink: '#172133',
    inkMuted: '#475569',
    accent: '#0f766e',
    accentHover: '#115e59',
    warmAmber: '#b45309',
    terracotta: '#b91c1c',
  },
} as const;

export type BrandingConfig = typeof BRANDING;
