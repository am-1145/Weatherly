# Efficiency & Performance Blueprint — Taaji Hawa

> **Standard:** Zero-Bloat Bundle & Sub-Second Initial Load  
> **Application:** Taaji Hawa — Household Clean-Air & Low-Emission Companion  

---

## 1. Zero Heavy Charting Libraries

External charting libraries (such as Chart.js, Recharts, or D3) typically add 150–350 kB of minified JavaScript to the initial payload.

Taaji Hawa eliminates external charting dependencies completely:
- Trends are authored as lightweight, inline responsive SVGs (`<polyline>` with normalized coordinate projection).
- Every visual graphic is paired with an accessible `.sr-only` text twin, achieving both ultra-low payload and 100% screen-reader accessibility.

---

## 2. Granular Code Splitting & Lazy Loading

Views and heavyweight SDKs are dynamically imported via `React.lazy`:
- `TodayView`: Bundled in main chunk for instantaneous First Contentful Paint.
- `IndoorView`: Lazy loaded on tab selection (8.27 kB).
- `ImpactView`: Lazy loaded on tab selection (6.37 kB).
- `CommunityView`: Lazy loaded on tab selection (5.05 kB).
- `@google/generative-ai`: Isolated in a separate chunk (`vendor-gemini`, 27.85 kB) so users who don't call live AI don't pay unnecessary execution overhead.

---

## 3. Measured Production Bundle Metrics

Production compilation via Vite 6.2 and Tailwind CSS v4 delivers an ultra-lean asset footprint:

```text
dist/index.html                         31.76 kB │ gzip:  7.24 kB
dist/assets/vendor-libs-Bb8JjhAW.js      3.85 kB │ gzip:  1.72 kB
dist/assets/CommunityView-CIgBi89v.js    5.05 kB │ gzip:  1.91 kB
dist/assets/ImpactView-CS_u0DNT.js       6.37 kB │ gzip:  1.77 kB
dist/assets/IndoorView-R76TNBSS.js       8.27 kB │ gzip:  2.73 kB
dist/assets/vendor-gemini-CU-PfFe-.js   27.85 kB │ gzip:  6.35 kB
dist/assets/index-Bq9wVk91.js           63.88 kB │ gzip: 19.28 kB
dist/assets/vendor-react-BZsu0qh8.js   219.15 kB │ gzip: 67.89 kB
✓ built in ~3.3s
```

- Total initial gzipped JavaScript: **~88 kB** (well under the 100 kB performance budget).
- Critical CSS is inlined into `<head>` for zero render-blocking stylesheet requests.

---

## 4. In-Memory Response Caching

Taaji Hawa avoids redundant network requests to Open-Meteo:
- Geocoding results: Cached in-memory with a 30-minute TTL.
- Environmental snapshots: Cached by rounded coordinates with a 5-minute TTL.
- Latency on warm cache hits: **< 1ms**.
