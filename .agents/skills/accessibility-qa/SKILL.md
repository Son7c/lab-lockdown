---
name: accessibility-qa
description: Accessibility and input-parity verification checklist for LAB LOCKDOWN, covering WCAG AA contrast, keyboard/mouse parity, focus management, aria-live announcements, audio mute, reduced motion, and non-color indicators.
---

# Accessibility QA Checklist

Verify every UI screen, HUD overlay, modal, and Canvas interaction against these requirements:

1. **WCAG AA Contrast (>= 4.5:1)**
   - Ensure all readable UI text, HUD labels, terminal copy, badges, and button labels meet at least `4.5:1` contrast against their backgrounds (`3:1` minimum for large text >= 18pt / 14pt bold and essential non-text UI boundaries).
   - Test both active states and disabled/muted states so critical labels remain legible.

2. **Full Keyboard & Mouse Parity**
   - **Movement**: Support both `WASD` / `Arrow` keys and mouse click-to-move seamlessly without mode switching.
   - **Modal Actions**: Support `1`, `2`, `3` hotkeys for inspection/repair modal choices, `Enter`/`Space` for buttons, and `Escape` where safe/applicable, alongside full pointer click support.
   - Never trap keyboard focus outside an open modal, and return focus cleanly to the canvas or trigger control when a modal closes.

3. **Visible Focus Rings**
   - Provide high-contrast `:focus-visible` outlines on all interactive controls (buttons, toggles, modal choices, links, and canvas focus container). Never suppress outlines without a stronger replacement.

4. **Screen Reader Status Announcements (`aria-live="polite"`)**
   - Maintain a visually clean (or screen-reader-accessible) `aria-live="polite"` status region announcing key game events: wave changes, PC alerts/breaches, SEB/Wi-Fi repairs, inspection verdicts, and run end states.
   - Avoid spamming `aria-live` on every 60fps tick; announce discrete state transitions only.

5. **Audio Mute Toggle**
   - Provide an accessible, keyboard-operable mute/unmute toggle (`aria-pressed` state + clear label) that immediately silences or restores Web Audio API effects.

6. **Reduced Motion Support (`prefers-reduced-motion`)**
   - Respect `@media (prefers-reduced-motion: reduce)` in CSS transitions/animations and check `window.matchMedia("(prefers-reduced-motion: reduce)")` in Canvas rendering to disable or tone down screen shake, rapid flashes, and decorative particle bursts.

7. **Semantic Status Indicators (Never Color Alone)**
   - Pair every status color (OK, warning, SEB lockout, Wi-Fi drop, AI cheating alert) with distinct text labels, abbreviations, patterns, or geometric shapes/icons (ASCII/SVG, never emojis) so color-vision-deficient players can read lab state unambiguously.
