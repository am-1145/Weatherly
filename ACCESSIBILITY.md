# Accessibility Standards & WCAG 2.2 AA Compliance — Taaji Hawa

> **Standard:** WCAG 2.2 Level AA Full Compliance  
> **Application:** Taaji Hawa — Household Clean-Air & Low-Emission Companion  

---

## 1. Compliance Baseline & Core Principles

Taaji Hawa is engineered from the ground up to comply with **WCAG 2.2 Level AA**, ensuring barrier-free access for families, elderly citizens, and assistive technology users navigating urban air pollution:

- **Perceivable:** All visual graphs (such as the 7-hour trend sparkline) include structured `.sr-only` text twins; color is never used as the sole indicator of status.
- **Operable:** Complete keyboard traversability (`Tab`, `Shift+Tab`, `ArrowLeft/Right`, `Home`, `End`, `Enter`, `Escape`), skip-to-content link, and visible focus outlines.
- **Understandable:** Predictable navigation, explicit form labels bound to inputs via `htmlFor`/`id`, and multilingual RTL support for Arabic.
- **Robust:** Strict semantic HTML5 landmarks and standard ARIA attributes (`role="tablist"`, `role="dialog"`, `aria-modal="true"`, `aria-live="polite"`).

---

## 2. Semantic Landmark Structure

```html
<header role="banner" aria-label="Taaji Hawa navigation header">
  <nav aria-label="Primary sections">
    <div role="tablist" aria-label="Taaji Hawa views">
      <button role="tab" id="nav-tab-today" aria-selected="true" ...>Today</button>
      <button role="tab" id="nav-tab-indoor" aria-selected="false" ...>Home & Indoor</button>
      <button role="tab" id="nav-tab-impact" aria-selected="false" ...>Impact & Routine</button>
      <button role="tab" id="nav-tab-community" aria-selected="false" ...>Neighborhood</button>
    </div>
  </nav>
</header>

<main id="main-content" tabindex="-1">
  <!-- Active View (TodayView / IndoorView / ImpactView / CommunityView) -->
</main>

<footer role="contentinfo" aria-label="Application footer">
  ...
</footer>
```

---

## 3. The Twin Representation Rule for Visualizations (WCAG SC 1.1.1)

All visual SVGs are paired with screen-reader text twins:

```tsx
<div className="text-[11px] font-medium text-[var(--an-ink-muted)] mb-1">Recent 7-hr AQI Trend</div>
<span className="sr-only">
  Hourly AQI trend values: {environment.hourlyAqiTrend.join(', ')}
</span>
<svg viewBox="0 0 160 36" className="w-full h-9" aria-hidden="true">
  <polyline
    fill="none"
    stroke={aqiColor}
    strokeWidth="2.5"
    points={sparklinePoints}
  />
</svg>
```

---

## 4. Keyboard Navigation & Visible Focus Outlines (WCAG SC 2.4.7)

1. **High-Contrast Focus Indicators (`src/index.css`):**
   ```css
   :focus-visible {
     outline: 2px solid var(--an-accent);
     outline-offset: 2px;
   }
   ```
2. **Skip-to-Content Link (`index.html`):**
   ```html
   <a
     href="#main-content"
     class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0f766e] focus:text-white focus:rounded-lg font-semibold text-sm"
   >
     Skip to main content
   </a>
   ```
3. **Modal Dialog Focus Trap & Escape Handler:**
   The `HouseholdProfileModal` captures the `Escape` key to close gracefully and supports tab navigation across all form controls.

---

## 5. Reduced-Motion & Contrast Modes

1. **`prefers-reduced-motion`:**
   Taaji Hawa honors the user's OS-level motion preference and provides an in-app accessibility mode switch that reduces transition and animation durations to `0.01ms`.
2. **High-Contrast Mode:**
   Adds high-contrast borders and elevated text contrast across all components.
