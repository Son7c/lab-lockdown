---
name: coding-security
description: Security and code hygiene checklist for Next.js App Router API routes, Gemini SDK integration, rate limiting, security headers, and deterministic fallbacks in LAB LOCKDOWN.
---

# Coding & Security Guardrails

Apply these rules whenever creating or modifying server routes, configuration, or TypeScript modules:

1. **Server-Only Secrets**
   - Keep `GEMINI_API_KEY` and any server credentials strictly in server-side code (Route Handlers, Server Actions, server-only utilities).
   - Never prefix secret keys with `NEXT_PUBLIC_` and never echo keys, environment dumps, or raw stack traces in HTTP responses or logs.

2. **Strict Schema Validation (Zod)**
   - Validate every incoming API request body and every external/LLM JSON response with strict Zod schemas.
   - Enforce bounded string lengths, numeric ranges, and finite enum values on all inputs to prevent prompt injection bloat and malformed state.
   - Reject invalid client payloads with HTTP `400` and a minimal, non-leaky JSON error object.

3. **In-Memory Rate Limiting**
   - Protect `/api/director` and `/api/debrief` with an in-memory per-IP (or session-keyed) sliding-window or token-bucket rate limiter.
   - When rate-limited (or when upstream Gemini returns 429/5xx/timeout), return a valid deterministic fallback payload (or clean non-blocking response) so the game loop never stalls.

4. **Security Headers**
   - Configure baseline HTTP security headers in `next.config.*` (or middleware):
     - `X-Content-Type-Options: nosniff`
     - `X-Frame-Options: DENY`
     - `Referrer-Policy: strict-origin-when-cross-origin`
     - `Permissions-Policy` restricting unused hardware APIs (camera, microphone, geolocation).
     - Strict `Content-Security-Policy` compatible with Next.js App Router and Canvas/Web Audio without `unsafe-eval` in production.

5. **Clean Error Handling & Deterministic Fallback**
   - Wrap all `@google/genai` calls in `try/catch` with an explicit timeout (`AbortSignal.timeout` or race).
   - Never let an API route throw an unhandled rejection; log concise structured errors without sensitive data and serve from the deterministic bank on failure.

6. **Type Safety & Zero Dead Code**
   - Enforce strict TypeScript (`noImplicitAny`, `strict: true`). Never use `any`, `@ts-ignore`, or silent empty `catch {}` blocks.
   - Remove unused imports, unused variables, commented-out blocks, and placeholder files before finishing any task.
   - Never include emojis in code, comments, logs, or UI strings.
