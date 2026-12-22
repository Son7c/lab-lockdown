# AGENTS.md — LAB LOCKDOWN

## Project Overview

- **Project**: LAB LOCKDOWN — a browser-playable 60fps 2D top-down arcade survival game built for LARPATHON ("Turn Your Real Problem Into a Playable Game").
- **Hard Deadline**: December 22, 2026, 6:00 PM IST.
- **Real Problem**: Running an offline college coding contest in a 16-PC lab — catching sneaky AI tab-switchers while fixing broken Safe Exam Browser (SEB) URL filters that lock out legitimate local IDEs and patching flaky lab Wi-Fi.

## Architecture Invariants

- **Deterministic 60fps Client Core**: The 60fps HTML5 Canvas game loop, physics, collision, entity updates, and input handling run 100% client-side in deterministic TypeScript with zero frame drops. The game must be playable immediately with WASD / Arrow keys or mouse click-to-move, with zero dependency on network or AI availability.
- **Asynchronous AI Layer**: The AI layer uses `gemini-3.5-flash-lite` via the `@google/genai` SDK and runs strictly asynchronously off the render/simulation loop:
  - `POST /api/director`: Generates realistic screen-inspection cases and adapts wave pressure to neglected lab zones or player mistakes.
  - `POST /api/debrief`: Produces tactical post-run coaching based on run telemetry.
- **Zod + Deterministic Fallback**: Both `/api/director` and `/api/debrief` must validate request payloads and model outputs with Zod. On any API error, timeout, validation failure, rate limit, or missing key, routes must return a clean, valid response from a rich deterministic fallback bank so gameplay never freezes, stalls, or crashes.

## Gemini 3.5 Flash-Lite API Rules

When calling `gemini-3.5-flash-lite` through `@google/genai`:
- **Never** pass `temperature`, `topP`, `topK`, `frequencyPenalty`, or `presencePenalty`.
- **Always** set `thinkingConfig: { thinkingLevel: "low" }` and request flat JSON response schemas (`responseMimeType: "application/json"` + flat `responseSchema`), then validate the parsed JSON with Zod.
- **Never** end `contents` with a `model` role turn; the final turn in `contents` must always be a `user` turn.
- Keep `GEMINI_API_KEY` server-only (never expose in `NEXT_PUBLIC_*` variables or client bundles).

## Code & UI Rules

- **Stack**: Next.js 16 App Router + React 19 + strict TypeScript (`strict: true`, zero `any`, zero `@ts-ignore` / `@ts-expect-error`).
- **Zero Emojis**: Do not use emojis anywhere in UI copy, code comments, console/server logs, commit messages, or README.
- **Repo Size Budget**: Keep total repository size strictly under 10 MB (prefer procedural Canvas rendering, Web Audio API synthesis, and lightweight SVG/CSS over large binary assets).
- **Quality & Safety**: Follow workspace skills in `.agents/skills/coding-security/SKILL.md` and `.agents/skills/accessibility-qa/SKILL.md` for all routes, components, and UI changes.
