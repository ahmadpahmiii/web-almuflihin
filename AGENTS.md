# AGENTS.md — Pondok Pesantren Al-Muflihin Web Profile

> Repository instructions for autonomous and cloud Remote Agent sessions.
> Read this file and `docs/PRD_Pondok_Pesantren_Al_Muflihin.md` completely before making any design or engineering decisions.

---

## 1. Source of Truth & Phase 1 Scope

- **Source of Truth:** `docs/PRD_Pondok_Pesantren_Al_Muflihin.md` (overrides any conflicting general guideline).
- **Project Root:** The Next.js project lives directly in the **repository root** (`.`). Do NOT scaffold inside any scratch folder or nested subdirectory.
- **Phase 1 Strict Scope (Design-First UI/UX & Interactive Animation Preview):**
  - Complete design system tokens, all **8 public routes** (`/`, `/profil`, `/pendidikan`, `/prestasi`, `/warta`, `/warta/[slug]`, `/galeri`, `/psb`, `/kontak`), animations, interactive states, and typed mock repository (`src/data/mock/`).
  - Seed all visible Al-Muflihin copy, stats, achievements, news, agenda, and PSB waves from **PRD Section 11** behind clean `src/features/*/{domain,data,ui}` repository interfaces so Sanity can replace `src/data/mock/` in Phase 2 with zero UI changes.
- **Out of Scope in Phase 1 (Do NOT build):**
  - Sanity CMS, `/studio`, databases, backend CRUD, authentication, `/api/revalidate`, Docker, or production deployment.

---

## 2. Mandatory Stack & Clean Architecture

- **Core Stack:** Next.js (App Router, RSC-first) + React 19 + TypeScript (`strict: true`) + Tailwind CSS v4 (`@tailwindcss/postcss`, CSS-first `@theme` tokens in `src/app/globals.css`, **zero `tailwind.config.js`**) + `zod` + `pnpm` + Biome.
- **Feature-Sliced Clean Architecture:**
  - `src/app/(site)/*` — thin Server Component route entrypoints (`layout.tsx`, `page.tsx`, `profil/page.tsx`, `pendidikan/page.tsx`, `prestasi/page.tsx`, `warta/page.tsx`, `warta/[slug]/page.tsx`, `galeri/page.tsx`, `psb/page.tsx`, `kontak/page.tsx`).
  - `src/features/{profil,pendidikan,prestasi,warta,galeri,psb,kontak}/{domain,data,ui}` — vertical feature slices. Features import only from `src/shared/*` and their own `domain/` and `data/` adapters; **never import another feature's internals**.
  - `src/data/mock/*` — typed seed data matching domain interfaces.
  - `src/shared/{config,lib,motion,ui}` — cross-cutting primitives with zero business logic.
- **Motion & Scroll:**
  - Use `motion` (`motion/react`) isolated in small `'use client'` leaf components.
  - Desktop-only smooth scroll via `lenis` (`lenis/react`, `smoothWheel: true`, `syncTouch: false` so mobile touch scrolling stays 100% native).
  - Full `prefers-reduced-motion` support (`useReducedMotion`, disabling Lenis and scroll-linked scaling with static fallback).
  - **ZERO GSAP.**
  - **ZERO `window.addEventListener('scroll')`.**
  - **ZERO `useState` on continuous scroll progress ticks** — drive all scroll-linked scale/opacity purely via `useScroll` + `useSpring` + `useTransform` `MotionValue`s on GPU-composited `transform` and `opacity` only.
- **Typography (`next/font/google`, self-hosted with `font-display: swap`):**
  - `Newsreader` — display serif. Any italic display word with descenders (`y g j p q`) MUST use `leading-[1.15]` minimum and `pb-1` clearance.
  - `Plus Jakarta Sans` — body, UI, navigation, buttons, forms, and `tabular-nums` for all metrics, dates, and fees.
  - `Amiri` — Arabic calligraphic accents strictly with `dir="rtl"` and `lang="ar"`.
  - `JetBrains Mono` — schedule timestamps (`04.00 WIB`), publication dates, academic year tags, and Shot IDs.
  - **Banned fonts:** `Inter`, `Roboto`, `Open Sans`, `Fraunces`, `Instrument Serif`.
- **Icons:** `@phosphor-icons/react` ONLY (standardized stroke weight, e.g. `weight="regular"`).
  - **Banned:** `lucide-react`, hand-rolled decorative SVG icons, and emojis in code, markup, UI, copy, or alt text.

---

## 3. Non-Negotiable Anti-Slop Design System Locks

> PRD Section 4 and Section 10 take precedence over any conflicting generic rule.

- **Design Read:** Editorial Academic Heritage web profile for Indonesian parents (*calon wali santri*) and prospective santri of Pondok Pesantren Al-Muflihin (Cirebon).
- **Dials:** `DESIGN_VARIANCE: 6` · `MOTION_INTENSITY: 7` · `VISUAL_DENSITY: 3`.
- **ZERO GRADIENTS (Scoped Zone 1 / Zone 2 Boundary):**
  - **Zone 1 (Beranda `/` Opening & 24-Hour Campus Flight Stage ONLY):** Permits full-bleed architectural photography with top/bottom/right edge-only protective legibility scrims (`rgba(11, 33, 25, 0.56)` fading cleanly to transparent across the middle viewport), translucent architectural hotspot pins (`rgba(11, 33, 25, 0.78)`), a subtle closing vertical hairline trace, and an adaptive transparent-to-light navbar on `/`.
  - **Zone 2 (Lower Beranda & All 7 Secondary Routes `/profil`, `/pendidikan`, `/prestasi`, `/warta`, `/galeri`, `/psb`, `/kontak`):** Strict **ZERO GRADIENTS** (`linear-gradient`, `radial-gradient`, `conic-gradient`, mesh blobs banned), zero heavy drop shadows, zero text pills overlaid on content photos, and flat architectural surfaces only.
- **Light Editorial-Only Theme Lock:**
  - Canvas: `#FAFAF9` (`--color-canvas`)
  - Surface: `#FFFFFF` (`--color-surface`)
  - Surface Subtle: `#F3F4F2` (`--color-surface-subtle`)
  - Hairline Borders: `1px solid #E4E6E3` (`--color-border`) and `#CDD2CC` (`--color-border-strong`)
  - Ink: `#111513` (`--color-ink`), Muted: `#525A56` (`--color-ink-muted`), Subtle: `#6E7772` (`--color-ink-subtle`)
  - Single Locked Brand Accent: Deep Pesantren Forest `#133A2C` (`--color-brand`), Hover `#0D2A20` (`--color-brand-hover`), Soft `#EAF2EE` (`--color-brand-soft`).
  - Only the single closing PSB CTA band and footer use solid `#133A2C` with white ink. No mid-scroll dark mode switches.
  - **No heavy drop shadows** (`shadow-md`, `shadow-lg`, `shadow-xl` banned).
  - **No banned palettes:** Reject beige+brass (`#FAF8F4` / `#B08D57`) and neon-gold/dark-emerald AI templates.
- **ZERO Em-Dashes (`—`) and ZERO Emojis** in any rendered Indonesian UI string (headlines, eyebrows, pills, body, quotes, captions, buttons, alt text). Use commas, colons, periods, or middots (`·`) instead.
- **Shape Consistency Lock:**
  - Cards & media frames: `rounded-[8px]` (`border border-border`).
  - Buttons & form inputs: `rounded-[6px]`.
  - Micro status badges only: `rounded-full px-2.5 py-0.5 text-xs`.
- **Navigation & Hero Hard Caps:**
  - Sticky desktop navbar: single line, height `<= 72px`, 6 concise links + 1 solid `Daftar PSB` button, zero wrapped CTA labels. Clean drawer below `1024px`.
  - Hero: `min-h-[100dvh]` (NEVER `h-screen`), top padding `<= pt-24`, max 4 text elements (Arabic title/eyebrow, H1 `<= 2` lines, subtext `<= 20` words, 1 primary + max 1 secondary CTA), primary CTA visible above the fold.
  - **No duplicate CTA intent labels** on the same page.
- **Layout Rhythm & Anti-Slop Bans:**
  - **Eyebrow restraint:** Uppercase tracked micro-labels count `<= ceil(sections / 3)` per page.
  - **Zero repeated section layout families** on the same page.
  - **No split-header bloat** (no left big headline + right small explainer paragraph as section headers; use vertical stack).
  - **No 18-row `divide-y` list dumps** (use categorized tab groups or cards).
  - **Bento cell count matches item count exactly** (zero blank tiles).
  - **No text pills or decorative labels overlaid on photos** (outside Zone 1's calibrated architectural hotspot pins).
  - **No decorative scroll cues** (`Scroll`, `↓ scroll`), section-numbering eyebrows (`00 / INDEX`), version footers, or decorative dots.
- **Visual Slots (`PlaceholderFrame`):**
  - Every image/video slot uses a dignified architectural `PlaceholderFrame` displaying the exact **Shot ID**, **Aspect Ratio**, and **Subject Guide** from **PRD Section 12** (with subtle architectural framing so scroll-zoom and parallax read clearly before real photography arrives).
- **Interactive States & Accessibility (WCAG AA):**
  - **Loading:** Shape-matched flat stone skeletons (`bg-surface-subtle animate-pulse`), never circular spinner overlays.
  - **Empty:** Calm editorial state explaining when no items exist.
  - **Error:** Inline field errors BELOW inputs; labels ALWAYS above inputs with `gap-2`; never placeholder-as-label.
  - **Tactile:** `:active` buttons apply `scale-[0.98]` over `150ms`.
  - **Contrast & Overflow:** WCAG AA contrast (`>= 4.5:1`) on all buttons, form labels, inputs, placeholders, and error messages. Visible keyboard focus rings. Zero horizontal overflow at `390px`.

---

## 4. Engineering Discipline (`ponytail` + `full-output-enforcement`)

- **Coding Mode (`ponytail` full):** Write the smallest complete change that solves the task. Reuse existing repo helpers, standard library/platform APIs, and already-installed packages before adding dependencies or abstractions. No unrequested options, wrappers, speculative "for later" code, or dead files.
- **Shortcuts & Debt (`ponytail-debt`):** Any deliberate shortcut with a known limit gets a one-line comment `shortcut: <the limit>, <when to upgrade>`.
- **Complete Output Only (`full-output-enforcement`):** Zero stubs, zero `// TODO`, zero `// ...`, zero omitted sections. Every one of the 8 routes, filters, lightboxes, accordions, YouTube click-to-play facade, 4-chapter scroll walkthrough, and 6-field PSB -> WhatsApp form (+ clipboard copy fallback, zero NIK) must be completely implemented.
- **Modern Web Checks (`modern-web-guidance`):** Before writing custom modals/dialogs, lightboxes, tabs, accordions, forms, date/timezone handling (`Asia/Jakarta`), or CSS scroll/accessibility code, prefer modern native web platform APIs and check best practices (`npx -y modern-web-guidance@latest search "<query>"` when network allows).
- **Motion Token Discipline (`transitions-ds` + `transitions-polish`):** Match timing to *usage*, not habit:
  - Asymmetric open/close: modals/dropdowns open `250ms`, close `150ms` (never delay a close or hover-out).
  - Symmetric reversible states: tabs, accordions, and icon/text swaps share `250ms` (`150ms` for text swaps) both ways.
  - Stagger: `40ms` per item (`80ms` for a few large items), capping total stagger around `<= 300ms`.
  - Default surface easing: `cubic-bezier(0.22, 1, 0.36, 1)` (overshoot curves only for entrances, never closes).
  - Travel distances subtle (`4px` to `12px`); pre-scale subtle (`0.96` to `0.99`); button `:active` press `scale-[0.98]`.
  - Honor `prefers-reduced-motion` across all component states and scroll effects.
- **Targeted Unit Tests:** Include clean unit checks (Vitest or Node test runner) for:
  1. PSB Zod schema validation (all 6 fields, zero NIK).
  2. WhatsApp URL builder & `encodeURIComponent` formatting.
  3. WIB (`Asia/Jakarta`) agenda auto-split (*Akan Datang* vs *Telah Selesai*).
- **Verification Gate Before Committing:**
  - Ensure `pnpm` is installed (`corepack enable` or `npm install -g pnpm` if missing).
  - Run all of the following and ensure exit code `0`:
    - `pnpm typecheck`
    - `pnpm lint` (Biome)
    - `pnpm test`
    - `pnpm build`

---

## 5. Mandatory Role-to-Skill Mapping & 4-Role Anti-Slop Review Loop

Whenever a skill listed below is available in the agent runtime, the assigned role MUST read/follow it. In cloud environments where local `~/.agents/skills/` are absent, follow the rules distilled in Sections 2 to 4 above and `docs/PRD_Pondok_Pesantren_Al_Muflihin.md`.

| Role | Assigned Skills (Read Before Starting) | Responsibility |
| :--- | :--- | :--- |
| **Role 1: Design System & Mock Architect** | `design-taste-frontend`, `minimalist-ui`, `impeccable`, `transitions-ds`, `modern-web-guidance`, `ponytail`, `context7-mcp` | Tailwind v4 `@theme` tokens in `src/app/globals.css`, `next/font/google` setup, `PlaceholderFrame`, motion tokens & primitives (`LenisProvider`, `Reveal`, `CampusWalkthroughStory`), and `src/data/mock/` + `src/features/*/{domain,data}` contracts. |
| **Role 2: UI/UX Developer (Coding)** | `ponytail` (full), `full-output-enforcement`, `design-taste-frontend`, `minimalist-ui`, `transitions-dev`, `transitions-ds`, `transitions-polish`, `modern-web-guidance`, `context7-mcp` | Implements all 8 public routes with lean, complete code, full interactive states (skeletons, empty states, inline validation errors, lightboxes, YouTube Poster Facade, `:active` push feedback), unit tests, and passes `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`. |
| **Role 3: Live Browser UI/UX Tester** | `chrome-devtools`, `a11y-debugging`, `web-perf`, `debug-optimize-lcp` | Runs live verification against the **deployed Vercel Staging (`develop`) or Production (`main`) URL** (NEVER `localhost` / `pnpm dev`). Visits every route at **Desktop (`1440×900`)** and **Mobile (`390×844`)**, scrolls through all 4 chapters of the Campus Flight (`04.00 → 21.00`) to verify zoom and scene transitions, tests the 6-field PSB → WhatsApp redirect and *"Salin Format Pendaftaran"* clipboard fallback, confirms `/galeri` YouTube poster facade and `/kontak` Google Maps embed render cleanly with zero console/CSP/CORS errors, collects CWV/LCP/CLS/network findings, and captures screenshots. |
| **Role 4: Anti-Slop Design, Code, A11y, Security & Performance Critic** | `impeccable` (`critique` / `audit` / `polish`), `design-taste-frontend` (Section 14 Pre-Flight), `transitions-polish`, `a11y-debugging`, `ponytail-review`, `security-audit` (diff review mode), `client-side-security`, `react-best-practices` | Audits live **Vercel** screenshots, HTTP security headers (via `vc curl`), DOM, and code diff against **PRD Section 10 Hard Anti-Slop Design Gate Checklist** (zero gradients, zero heavy shadows, zero em-dashes, zero emojis, hero fit & caps, single-line nav `<= 72px`, eyebrow restraint, zero repeated layouts, contrast `>= 4.5:1`, zero horizontal overflow on `390px`, reduced-motion fallback), plus `ponytail-review` checks (bugs, missing tests, bloat, edge cases like WIB timezone & URL encoding), `security-audit` checks (no PII/NIK exposure, safe external links `rel="noopener noreferrer"`, safe embeds, static CSP headers), and `react-best-practices` checks. Returns any `P0`/`P1` defects to Role 2 for fixes, then re-verifies on Vercel. |

### Deployment, Branching & Vercel-First QA Policy

- **`develop` = Staging:** Auto-deployed via Vercel Git integration to the persistent `develop` branch preview URL (`web-almuflihin-git-develop-fahmiaisar99-3160s-projects.vercel.app`).
- **`main` = Production:** Auto-deployed via Vercel Git integration when release PRs merge from `develop` into `main`.
- **CI Gate:** GitHub Actions (`.github/workflows/ci.yml`) runs `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and `pnpm audit --audit-level=high` on every PR and push to `develop` and `main`.
- **Protected Preview Access:** Keep Vercel Auth SSO enabled on Preview deployments. Use `vc curl` for HTTP/header verification and Vercel MCP `get_access_to_vercel_url` (or Trusted Sources OIDC token) for browser QA against staging — never disable Deployment Protection and never run QA/review skills against `localhost`.

> **Repo-wide audits & PR workflow (on demand only):** Use `ponytail-audit` for full-repo quality audits, `ponytail-debt` to list `shortcut:` comments, `grill-me` / `grilling` to stress-test plans before building, and `ponytail-task-to-pr` only when explicitly invoked by name. Note: `transitions-ui-generation` is optional and must NOT add AI-wireframe gimmicks that clash with Al-Muflihin's Editorial Academic Heritage aesthetic.

**Exit Gate:** Do NOT finish or push the final Phase 1 branch until **0 P0/P1 defects** remain and `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` all pass.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
