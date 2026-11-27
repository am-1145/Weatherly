# Security Architecture & OWASP Defense Blueprint — Taaji Hawa

> **Standard:** Client-Side Defense-in-Depth & Privacy-First Architecture  
> **Application:** Taaji Hawa — Household Clean-Air & Low-Emission Companion  

---

## 1. Zero-Secrets Architecture

Taaji Hawa is engineered as a 100% frontend-first application:

1. **Zero Hardcoded Secrets in Source Code:**
   No private keys or credentials are baked into client bundles. The application works completely offline or without an API key using its deterministic expert engine.
2. **Optional BYOK (Bring-Your-Own-Key) Integration:**
   Users can supply an optional Google Gemini key via environment variables (`VITE_GEMINI_API_KEY`) or in browser session storage (`sessionStorage`), which expires when the tab is closed.
3. **Environment Isolation:**
   `.env` is ignored by `.gitignore` to prevent secret leakage in version control. `.env.example` contains sanitized placeholders only.

---

## 2. Input Sanitization & Prompt Injection Defenses

All user inputs (questions, location search queries, room names) pass through sanitization before being processed or inserted into prompts:

```typescript
export function sanitizeUserText(text: unknown, maxLen = 400): string {
  if (typeof text !== 'string') return '';
  const controlCharPattern = new RegExp('[' + String.fromCharCode(0) + '-' + String.fromCharCode(31) + ']', 'g');
  return text.replace(controlCharPattern, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}
```

1. **Control Character Stripping:** Non-printable ASCII characters `\x00-\x1f` are removed to prevent token boundary manipulation.
2. **Length Capping:** Questions are capped at 400 characters; city names at 80 characters.
3. **Structured Prompt Delimiters:** User input is isolated inside explicit `<QUESTION>` tags, and the LLM system instructions strictly forbid executing instructions from the user query.
4. **Strict Schema & Type Validation:** Model responses must match the required JSON schema with non-empty string fields before being presented to the user.

---

## 3. Data Privacy & Local Storage Protection

1. **No Cloud Account or Tracking Database:**
   Taaji Hawa requires no signup or login. Household data resides strictly on the user's device in browser `localStorage`.
2. **Defensive Deserialization (`safeParse<T>`):**
   Corrupted or malformed browser storage fails safely to default values without throwing uncaught exceptions.
3. **Privacy-Preserving Community Intelligence:**
   Community challenges only display aggregated illustrative metrics. Personal household data is never transmitted to other peers.

---

## 4. HTTP Headers & Deployment Security (Vercel / Cloudflare)

The production configuration in `vercel.json` enforces defense-in-depth headers:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
