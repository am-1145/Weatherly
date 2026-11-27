// ============================================================
// src/config/branding.ts
// Product Identity: Taaji Hawa
// Calm, family-friendly clean-air & low-emission companion
// ============================================================

export const BRANDING = {
  productName: 'Taaji Hawa',
  productNameShort: 'Taaji Hawa',
  suiteName: 'Taaji Hawa Household Clean-Air Companion',
  tagline: 'Practical daily decisions for healthier indoor air and lower-emission routines',
  companyName: 'Taaji Hawa Public Health Initiative',
  version: '1.0.0',
  supportEmail: 'contact@taajihawa.app',

  standards: [
    { label: 'WCAG 2.2 AA', tooltip: 'Accessible contrast, keyboard navigation, and screen-reader twins' },
    { label: 'EPA AQI Scale', tooltip: 'Standardized PM2.5 breakpoint conversions' },
    { label: 'Open-Meteo', tooltip: 'External air-quality feed with transparent provenance' },
    { label: 'Client-Side Gemini', tooltip: 'Structured, household-aware guidance with deterministic fallback' },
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
