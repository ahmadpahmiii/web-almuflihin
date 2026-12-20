# Beranda Hybrid Editorial-Cinematic Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the complete dual-purpose Master Build Prompt (`docs/prompts/AL_MUFLIHIN_BERANDA_CINEMATIC_PROMPT.md`) and a standalone, browser-verified interactive HTML preview (`public/preview/beranda-cinematic.html`) fusing Alpine Tower Ride, Ember & Bun, and Blendy mechanics into Pondok Pesantren Al-Muflihin's Beranda (`/`).

**Architecture:** Single self-contained HTML/CSS/JS preview referencing existing campus photos via `../images/temp/*.jpg` (working identically via `file://` and Next.js `/preview/`), split strictly into Zone 1 (full-bleed cinematic scroll-scrubbed opening & 24-hour tour with scoped edge scrims and coordinate-pinned hotspots) and Zone 2 (100% locked Light Editorial `#FAFAF9` lower half featuring tabular metrics, Blendy `970ms` `clip-path` 4-Pillar TMI showcase with Ember & Bun leader-line highlights, Prestasi lightbox, Warta reader drawer, WIB agenda, and Deep Forest `#133A2C` PSB CTA + Footer). Accompanied by a standalone-capable + Next.js-porting Master Prompt.

**Tech Stack:** Plain HTML5, CSS Custom Properties, Vanilla ES6 JavaScript, Google Fonts (`Newsreader`, `Plus Jakarta Sans`, `Amiri`, `JetBrains Mono`), Lenis `1.1.13` (desktop-only smooth scroll, graceful fallback if offline), Phosphor-style crisp stroke inline SVGs.

**Spec:** `docs/superpowers/specs/2026-12-20-beranda-cinematic-hybrid-design.md`

## Global Constraints

- **Zero em-dashes (`—`) and zero emojis** anywhere in rendered Indonesian UI copy, titles, labels, captions, or alt attributes (use commas, colons, periods, or middots `·`).
- **Typography lock:** Only `Newsreader`, `Plus Jakarta Sans`, `Amiri` (`dir="rtl" lang="ar"`), and `JetBrains Mono` (`font-display: swap`). Any italic serif display word with descenders (`y g j p q`) uses `line-height: 1.15` and `padding-bottom: 4px`.
- **Zone 1 / Zone 2 boundary:** Subtle top/bottom protective scrims and translucent architectural hotspot pills (`rgba(14, 41, 32, 0.72)`) allowed ONLY inside Zone 1 (`#campus-flight`); Zone 2 enforces 100% flat Light Editorial surfaces (`#FAFAF9`, `#FFFFFF`, `#F3F4F2`, `#EAF2EE`, `#EDEBE4`) with zero gradients, zero heavy drop shadows, and zero text overlaid on content photos.
- **Privacy lock:** Live PSB Drawer collects strictly the 6 fields from `psbSchema.ts` with zero NIK field and zero public applicant table; opens `https://wa.me/6282120275420?text=...` with `noopener,noreferrer` plus clipboard copy fallback.
- **4G & Accessibility lock:** Zero `mp4box.js` CDN load in Stage 1 HTML; desktop-only Lenis (`syncTouch: false`); compact `380vh` mobile stage with `"Lewati Tur ↓"` escape hatch; `prefers-reduced-motion: reduce` collapses Zone 1 into a static vertical stack; WCAG AA `>= 4.5:1` contrast; zero horizontal overflow at `390px`.
- **Complete output only:** Zero stubs, zero `// TODO`, zero omitted sections.

## Review Focus

1. **Opening directly via `file://` without a local server:** Image paths `../images/temp/*.jpg` and script boot must work cleanly without CORS/module errors or hanging when Lenis CDN is slow/offline.
2. **Per-scene cover-fit & pan-clamping on narrow portrait (`390×844`) and ultrawide viewports:** Mixing `16:9` (`profil-01.jpg`) and `4:3` (`hero-01.jpg`, `story-01..04.jpg`) must never expose `#0B2119` edges or clip pinned hotspot labels off-screen.
3. **Rapid clicks or swipes during Blendy's `970ms` `clip-path` panel wipe:** Clicking another tab mid-transition must never leave stale `clip-path` or stuck `z-index` layers; rapid keyboard/swipe interactions must reset the `10s` autoplay pause cleanly.
4. **Navbar & AnnouncementBar scroll boundary handoff:** Scrolling past the `36px` AnnouncementBar and crossing from Zone 1 into Zone 2 must flip the `72px` navbar cleanly once without flicker, jump, or covering anchored targets.
5. **Modal/Drawer focus & scroll lock hygiene:** Opening PSB Drawer, Prestasi Lightbox, or Warta Reader must pause Lenis cleanly, trap/restore focus, close on `Escape` and backdrop click, validate all 6 PSB fields with inline errors below inputs, and resume scrolling cleanly on close.

---

### Task 1: Author Full Master Build Prompt (`docs/prompts/AL_MUFLIHIN_BERANDA_CINEMATIC_PROMPT.md`)

**Files:**
- Create: `docs/prompts/AL_MUFLIHIN_BERANDA_CINEMATIC_PROMPT.md`
- Reference: `docs/superpowers/specs/2026-12-20-beranda-cinematic-hybrid-design.md`, `src/data/mock/*.ts`

**Interfaces:**
- Produces: Complete self-contained Parts 1–8 build specification + Part 9 Stage 2 Next.js + `motion/react` + Sanity CMS porting guide + Optional WebCodecs/`mp4box` Video Upgrade Appendix.

- [ ] **Step 1: Author `docs/prompts/AL_MUFLIHIN_BERANDA_CINEMATIC_PROMPT.md`**
  Include verbatim:
  - Header & product read (Editorial Academic Heritage + Hybrid Cinematic Opening)
  - Part 1: Fonts & exact typography rules (including italic descender clearance)
  - Part 2: Complete color tokens, Zone 1 vs Zone 2 surface locks, shape scale
  - Part 3: Asset manifest (all 10 landscape photos with exact native dimensions, Shot IDs, and path rule)
  - Part 4: DOM structure & exact measurements (AnnouncementBar `36px`, adaptive `72px` navbar, Zone 1 `#campus-flight` `580vh`/`380vh`, Zone 2 sections, drawers/modals, floating WhatsApp PSB button)
  - Part 5: Zone 1 Scroll-Scrubbed Flight Engine (`0.0 → 10.0` keyframes for `SCENE-0..5`, per-scene cover-fit & pan-clamping math, exact `(u, v)` hotspot table, rolling WIB clock/rail/timeline rules, load entrance WAAPI timings, `Prev/Next` & `"Lewati Tur"` jump targets)
  - Part 6: Zone 2 Blendy 4-Pillar TMI Interactive Wipe Engine (exact 16-point `cover(t)` table, `970ms` timing, 3-layer parallax factors `0.38`/`0.18`/`0.52`, Ember & Bun leader-line growth math, gliding underline, autoplay/keyboard/swipe rules)
  - Part 7: Complete Al-Muflihin Indonesian seed copy (zero em-dashes, zero emojis) for Hero, 4 Walkthrough chapters, 4 Stats, 4 TMI Pillars + 12 highlights, 3 Prestasi items, 3 Warta articles (full body), 3 upcoming WIB Agenda items, 6-field PSB schema & WhatsApp message template, and Footer
  - Part 8: Mobile `390×844` responsive spec, `prefers-reduced-motion: reduce` static collapse spec, and 12-item Acceptance Checklist
  - Part 9: Stage 2 Next.js App Router + `motion/react` (`MotionValue`-only, zero scroll-`useState`) + Sanity CMS Porting Blueprint + Scoped `AGENTS.md`/PRD Section 4 amendments + Optional WebCodecs `mp4box` Video Upgrade Appendix

- [ ] **Step 2: Verify Master Prompt hygiene**
  Run check confirming zero `—` inside quoted Indonesian UI copy blocks, zero emojis, zero `TBD`/`TODO` placeholders, and all 9 parts present.

---

### Task 2: Build Standalone Interactive HTML Preview (`public/preview/beranda-cinematic.html`)

**Files:**
- Create: `public/preview/beranda-cinematic.html`
- Consumes: `public/images/temp/{profil-01,hero-01,story-01,story-02,story-03,story-04,prog-01,prog-02,fasilitas-01,fasilitas-02}.jpg`

**Interfaces:**
- Exposes on `window`:
  - `window.AL_MUFLIHIN_FLIGHT = { getTimeline(), jumpTo(t), attachTransitionClips(manifest) }`
  - `window.AL_MUFLIHIN_PILLARS = { goTo(index, dir), getCurrent() }`

- [ ] **Step 1: Implement complete `public/preview/beranda-cinematic.html`**
  Build complete, zero-stub single-file HTML/CSS/JS implementing every section and interaction specified in Task 1 & the Design Spec:
  - Google Fonts (`Newsreader`, `Plus Jakarta Sans`, `Amiri`, `JetBrains Mono`) with `display=swap`
  - Optional Lenis `1.1.13` (`defer` with safe fallback if offline so `file://` works even offline!)
  - Slim `36px` non-sticky AnnouncementBar + adaptive `72px` single-line Navbar (transparent in Zone 1 → solid `#FFFFFF` + hairline in Zone 2) + responsive mobile drawer (`< 1024px`)
  - Zone 1 `#campus-flight` (`580vh` desktop / `380vh` mobile) with 6 cover-fit pan-clamped photo layers, dormant `<canvas id="flight-video">`, top/bottom edge-only protective scrim, blur-to-sharp entrance, right vertical clickable chapter rail, bottom-left rolling WIB clock + chapter summary, scrubbed `04:00–21:00` timeline + progress dashes, 11 coordinate-pinned hotspot tags clamped safely inside `[hw, W - hw]`, `Prev / Next` jump buttons, `"Lewati Tur ↓"` escape hatch, and closing Deep Forest veil + vertical hairline trace
  - Static vertical stack collapse for `@media (prefers-reduced-motion: reduce)`
  - Zone 2 crisp Light Editorial sections: Tabular Metrics Band (`MetricCounter` on IntersectionObserver) → Blendy 4-Pillar TMI Interactive Wipe Showcase (`970ms` `cover(t)`, 3-depth parallax, Ember & Bun animated leader lines, gliding underline, prev/next arrows, keyboard arrows, touch swipe, autoplay with `10s` user pause) → Prestasi 3-card grid + Detail Lightbox Modal → Split Warta (3 cards + full Article Reader Drawer with WhatsApp share) & WIB Agenda (3 upcoming cards) → Deep Forest `#133A2C` PSB CTA Band & Official Footer
  - Working 6-field PSB → WhatsApp Drawer (strict Zod-equivalent validation, inline errors below inputs, labels above inputs, `wa.me/6282120275420?text=...`, `"Salin Format Pendaftaran"` clipboard copy with fallback, zero NIK)
  - Floating WhatsApp Panitia PSB quick-action button + quick popover + secondary-route status toast

- [ ] **Step 2: Run automated static hygiene & JS syntax check on `public/preview/beranda-cinematic.html`**
  Verify:
  - Zero JavaScript syntax errors (`node --check` on extracted `<script>`)
  - Zero em-dashes (`—`) and zero emojis in rendered DOM copy
  - Every `../images/temp/*.jpg` reference resolves to an existing file on disk
  - Zero `tailwind.config.js` or unintended edits to `src/`

---

### Task 3: Live Browser UI/UX & Anti-Slop Verification (Desktop `1440×900` & Mobile `390×844`)

**Files:**
- Verify: `public/preview/beranda-cinematic.html`

- [ ] **Step 1: Serve `public/` temporarily or run `pnpm dev` and verify with `browser` subagent**
  Test at Desktop `1440×900` and Mobile `390×844`:
  1. Zero console errors, zero failed image requests, all 4 font families loaded.
  2. Scroll through Zone 1 (`t = 0 → 2.0 → 3.4 → 5.0 → 6.6 → 8.3 → 9.6`), verifying crisp cover-fit photos, rolling WIB clock, right rail updates, scrubbed timeline, pinned hotspot visibility & clamping, and `"Lewati Tur ↓"` jump.
  3. Verify navbar flips cleanly once entering Zone 2.
  4. Click tabs, Prev/Next arrows, and swipe on the Blendy 4-Pillar TMI Showcase; verify smooth `970ms` wipe, gliding underline, and leader-line reveals.
  5. Click a Prestasi card (verify Lightbox opens & closes on `Escape`), click a Warta card (verify Article Reader Drawer opens & renders full body), click `Daftar PSB` (verify inline validation errors on empty submit, then valid 6-field submit generates encoded `wa.me` URL + working clipboard copy).
  6. Verify zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) at `390×844` and capture desktop/mobile screenshots for review.
  7. Fix any `P0`/`P1` visual, layout, contrast, or interaction defects found and re-verify before reporting done.
