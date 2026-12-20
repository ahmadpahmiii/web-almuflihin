# Product Requirements Document (PRD)
## Web Profile — Pondok Pesantren Al-Muflihin (Cirebon)

> [!NOTE]
> **Document Status:** Finalized Requirements Blueprint (Post-Discovery & Architecture Lock-In)
> **Institution:** Pondok Pesantren Al-Muflihin (`مَعْهَدُ الْمُفْلِحِينَ الْإِسْلَامِي`) — Gebang Ilir, Cirebon, Jawa Barat
> **Target Domain:** `almuflihin.ponpes.id` (Production) · `staging.almuflihin.ponpes.id` (Staging)
> **Delivery Target:** 6–8 Weeks (Solo Developer · React/TypeScript + Mobile-Dev-Friendly Clean Architecture)

---

## 1. Executive Summary & Product Vision

### 1.1 Problem Statement
The existing temporary Gemini Canvas preview (~12,700 px single-page monolith) suffers from structural, security, and visual issues that undermine institutional trust:
1. **Kitchen-sink feature bloat:** Mixes a public institutional profile, PSB registration, a publicly visible applicant table exposing 16-digit NIKs, Excel exports, and an internal SIM dashboard (`Demo Admin`) on one scrolling page.
2. **Generic "AI Slop" aesthetic:** Relies on a formulaic Islamic green-and-gold gradient template, repetitive `rounded-2xl` cards, uppercase pill eyebrows on every section, and zero visual rhythm.
3. **Broken media & embeds:** Uses 7 flat placeholder icon banners instead of real institutional photography, and displays a broken Google Maps widget (`"Place info couldn't load"`).
4. **No real content operations:** Non-technical pesantren staff cannot publish news, agenda/events, achievements, or update yearly PSB waves without editing code.

### 1.2 Product Vision
Build a fast, dignified, **Editorial Academic Heritage** web profile for **Pondok Pesantren Al-Muflihin** that earns immediate trust from Indonesian parents (*calon wali santri*) on mid-range Android 4G phones, allows non-technical pesantren staff to publish dynamic content from their mobile browser in seconds, converts prospective families cleanly to Panitia PSB via WhatsApp, and demonstrates **FDE-grade (Forward Deployed Engineer)** staging/production containerization and CI/CD discipline at near-zero operating cost.

### 1.3 Strict Scope Boundaries (v1)

| In Scope (v1) | Explicitly Out of Scope (v1) |
| :--- | :--- |
| 8-route public institutional web profile + embedded CMS studio | Internal SIM Pesantren (CRUD Santri, Guru, Jadwal Mengajar) |
| Signature scroll-scrubbed zoom & 24-hour campus walkthrough on `/` | Public or admin login portals for students/parents |
| Dynamic Sanity CMS (Warta, Agenda/Events, Prestasi, Galeri, PSB Config, Pengumuman, Profil/FAQ) | Database storage or public display of applicant NIKs / personal documents |
| Lean 6-field PSB form redirecting cleanly to Panitia WhatsApp (+ copy fallback) | Online payment gateway / tuition billing / applicant status portal |
| Structured editorial media placeholders + Master Photo/Video Shot List | Full multi-language EN/AR switching (code remains i18n-ready; Arabic used as calligraphic accents) |
| Production (`almuflihin.ponpes.id`) + Staging (`staging.almuflihin.ponpes.id`) + Docker/CI FDE repo | Self-managed VPS as production single point of failure |

### 1.4 Target Personas & Success Metrics

- **Primary Visitor — Calon Wali Santri (Parents):** Mostly browsing on mid-range Android phones over 4G after receiving a link via WhatsApp or Instagram. Needs immediate clarity on Manhaj TMI, daily boarding life, achievements, fees/requirements, location, and effortless WhatsApp contact.
- **Secondary Visitor — Calon Santri & Alumni:** Explores campus atmosphere, extracurriculars, achievements, news, and upcoming pesantren events.
- **Content Operator — Humas / Panitia PSB (Non-Technical Staff):** Needs a clean Bahasa Indonesia mobile-friendly CMS (`/studio`) to publish articles, event posters, achievements, and update PSB waves/brochures without developer intervention.

**Technical & Product KPIs:**
- **Core Web Vitals (Mobile 4G):** LCP `< 2.5s`, INP `< 200ms`, CLS `< 0.1`.
- **CMS Freshness:** Staff publish → live site updated in `1–3 seconds` via On-Demand ISR webhook.
- **Zero Privacy Liability:** Zero PII stored in public datasets or exposed in public tables; zero NIKs collected via web URLs.
- **Operating Cost:** Rp 0/month cloud hosting & CMS (domain renewal only: ~Rp 55k–110k/year for `.ponpes.id`).

---

## 2. Tech Stack & Tooling Matrix

Chosen for **top performance**, **declarative mobile-dev readability**, **rich GPU-safe animation**, **long-term industry compatibility**, and **FDE infrastructure practice**.

| Layer | Technology / Tool | Why This Choice |
| :--- | :--- | :--- |
| **Framework** | **Next.js (App Router)** + **React 19** + **TypeScript (`strict`)** | Industry standard in React/TS & FDE roles. React Server Components (RSC) ship zero JS for static editorial sections; built-in `next/image` (WebP/AVIF), `next/font`, dynamic OG image generation, On-Demand ISR, and `output: "standalone"` for Docker. |
| **Styling** | **Tailwind CSS v4** (`@tailwindcss/postcss`) | CSS-first `@theme` design tokens in `globals.css` (no `tailwind.config.js`), Lightning CSS build speed, deterministic spacing/typography utilities. |
| **Headless CMS & Image CDN** | **Sanity CMS (Free Tier)** + `next-sanity` + `@sanity/image-url` + **Sanity TypeGen** | Verified Free Tier: 20 users, **2 datasets (`production` & `staging`)**, 10,000 docs, 100GB/mo bandwidth, 100GB asset storage, Rp 0/mo forever. Embedded `/studio` works on mobile browsers with Bahasa Indonesia labels. Built-in smart focal-point cropping CDN + PDF hosting + auto-generated TypeScript types. |
| **Animation & Parallax** | **`motion`** (`motion/react`) | Declarative React motion API (`useScroll`, `useTransform`, `useSpring`, `whileInView`, `layoutId`, `useReducedMotion`). Zero imperative GSAP lifecycle bugs across Next.js routes; clean mental model for mobile devs. |
| **Smooth Scroll** | **`lenis`** (`lenis/react`) | Enabled **only for desktop wheel/trackpad** (`smoothWheel: true`, `syncTouch: false`) and disabled under `prefers-reduced-motion`. Preserves 100% native touch scroll physics on iOS/Android. |
| **Icons** | **`@phosphor-icons/react`** | Crisp editorial icon family standardized at `weight="regular"` (`1.5` stroke aesthetic). Avoids generic Lucide/emoji clichés. |
| **Typography** | `next/font/google`: **Newsreader**, **Plus Jakarta Sans**, **Amiri**, **JetBrains Mono** | Self-hosted at build time with `font-display: swap` (zero Google Fonts network blocking, zero layout shift). |
| **Validation** | **Zod** | Single source of truth for PSB form validation, environment variable validation (`env.ts`), and webhook payload parsing. |
| **Package Manager & Quality** | **pnpm** · **Biome** (lint + format) · **Vitest** · **Playwright** | Fast installs; single Rust linter/formatter; unit tests for WA formatter, Zod schemas, and WIB agenda status; Playwright visual & E2E verification across 1440px and 390px viewports. |
| **Hosting & DNS** | **Vercel (Free)** + **Cloudflare DNS (Free)** + **Indonesian PANDI Registrar** | `.ponpes.id` registered via Rumahweb / DomaiNesia / Biznet Gio / IDCloudHost, DNS managed on Cloudflare, routed to Vercel Production (`main`) & Staging (`staging`) with free automatic HTTPS. |
| **FDE DevOps** | **Docker (multi-stage)** · **Docker Compose** · **GitHub Actions** · `/api/health` | Production-grade containerization & CI/CD pipeline baked into the repo—enabling an optional staging VPS mirror (Caddy/Coolify/Oracle Free) without risking live pesantren uptime. |
| **Analytics & SEO** | **Google Search Console** · **Cloudflare Web Analytics** · **Vercel Analytics** | Zero cookie-banner clutter, Rp 0 cost, full search indexing monitoring for `.ponpes.id` plus `/psb` and WhatsApp CTA tracking. |

---

## 3. System Architecture & Information Architecture

### 3.1 High-Level Architecture & Environment Flow

```mermaid
flowchart LR
    Staff["Humas & Panitia PSB (Mobile Browser)"] --> Studio["Embedded Sanity Studio (/studio)"]
    Studio --> SanityProd["Sanity Dataset: production"]
    Studio --> SanityStg["Sanity Dataset: staging"]

    SanityProd -- "Webhook (HMAC Signed)" --> RevalProd["POST /api/revalidate (Prod)"]
    SanityStg -- "Webhook (HMAC Signed)" --> RevalStg["POST /api/revalidate (Staging)"]

    GitStaging["Git Branch: staging"] --> CI["GitHub Actions CI (Lint, Typecheck, Vitest, Docker Build)"]
    GitMain["Git Branch: main"] --> CI

    CI --> VercelStg["Vercel Preview: staging.almuflihin.ponpes.id (noindex)"]
    CI --> VercelProd["Vercel Production: almuflihin.ponpes.id"]
    CI -. "Optional FDE Mirror" .-> DockerVPS["Docker + Caddy Staging VPS"]

    CF["Cloudflare DNS (Free) + .ponpes.id Registrar"] --> VercelProd
    CF --> VercelStg

    Parents["Calon Wali Santri (4G Mobile)"] --> CF
    VercelProd -- "PSB 6-Field Submit" --> WA["WhatsApp Panitia PSB (wa.me)"]
```

### 3.2 Complete Sitemap & Layout-Diversity Matrix

To enforce the **Section-Layout-Repetition Ban** (never repeating the same layout family twice on a page) and **Eyebrow Restraint** (maximum 1 uppercase micro-label per 3 sections), every route follows an intentional editorial structure:

| Route | Page Purpose | Primary Sections & Distinct Layout Families |
| :--- | :--- | :--- |
| `/` | **Beranda** (Curated Editorial Entry) | 1. **Asymmetric Split Hero** (`min-h-[100dvh]`, Arabic title + concise H1 ≤ 2 lines + subtext ≤ 20 words + 1 primary CTA `Daftar PSB` & 1 secondary CTA `Jelajahi Profil` + framed Hero photo)<br>2. **Inline Typographic Metric Band** (4 tabular numbers separated by crisp vertical hairlines—zero repetitive cards)<br>3. **Signature Scroll-Scrubbed 24-Hour Campus Walkthrough** (Split Sticky Stage: Masjid → Kelas TMI → Asrama Room Tour → Ekskul)<br>4. **Asymmetric Bento Grid — Pendidikan TMI** (exact cell count matching featured pillars, mixed photo + typographic tiles)<br>5. **Editorial Horizontal List — Prestasi Terbaru** (top 3 achievements with clean metadata & link to `/prestasi`)<br>6. **Split Feed — Warta Terbaru (left 7 cols) + Agenda Terdekat (right 5 cols)**<br>7. **Architectural PSB Conversion Band** (solid Deep Forest `#133A2C` band with white ink, single primary CTA to `/psb`) |
| `/profil` | **Profil & Manhaj** | 1. Editorial Page Header (vertical stack, zero split-header clutter)<br>2. Sejarah & Manhaj Darunnajah–Gontor (long-form `max-w-[65ch]` editorial column + documentary campus photo)<br>3. Visi & Misi (clean numbered architectural list)<br>4. Panca Jiwa & 4 Motto Pondok (2×2 flat hairline grid with English subtitles)<br>5. Pengasuh & Fasilitas Pondok (clean photo grid) |
| `/pendidikan` | **Pendidikan TMI** | 1. Sistem TMI 6 Tahun (SMP/MTs & SMA/MA visual timeline)<br>2. **18 Program Unggulan** (categorized tab groups—NOT a 18-row `divide-y` dump!)<br>3. **Ekstrakurikuler & Kegiatan Mingguan** (filterable pill categories)<br>4. **Jadwal Harian Santri** (grouped into 3 clear blocks: *Pagi & Ibadah*, *Akademik & Siang*, *Sore & Malam*) |
| `/prestasi` | **Prestasi (Hall of Fame)** | Client-side interactive category (`Semua`, `Prestasi Santri`, `Prestasi Guru`) & level filter (`Kabupaten`, `Provinsi`, `Nasional`) with `motion` `layoutId` active indicator + editorial card grid + certificate/photo lightbox modal. |
| `/warta` | **Warta & Agenda** | Two clean top views: **Warta Pesantren** (featured lead story + filterable article grid) and **Agenda & Kalender Kegiatan** (auto-separated *Akan Datang* vs *Telah Selesai* in WIB timezone with date block badges). |
| `/warta/[slug]` | **Detail Warta** | Reading-optimized `max-w-[68ch]` editorial article view with Sanity Portable Text renderer, focal-cropped cover image, related articles, dynamic WhatsApp OG preview card, and *"Bagikan ke WhatsApp"* button. |
| `/galeri` | **Galeri Kegiatan** | Album-filtered photo grid (with clean lightbox) + **Video Dokumentasi** using click-to-play YouTube Poster Facade (zero YouTube iframe JS until clicked). |
| `/psb` | **Pendaftaran Santri Baru** | 1. Active PSB Status & Tahun Ajaran Header<br>2. **3-Column Gelombang Timeline** (auto-highlighting active wave from CMS)<br>3. **Persyaratan & Rincian Biaya** (grouped chunks, clean tabular numbers)<br>4. **Download Brosur Resmi** (PNG High-Res & Print PDF direct from Sanity CDN)<br>5. **Lean 6-Field PSB Form → WhatsApp** (+ *"Salin Format Pendaftaran"* fallback) |
| `/kontak` | **Kontak & Lokasi** | 1. Styled Alamat & Kontak Resmi Panitia Card + 5 Official Social Links<br>2. **Fixed Google Maps Embed** (clean official coordinates/place query iframe—zero broken Places API overlay) + *"Buka di Google Maps"* one-tap button<br>3. **FAQ Wali Santri** (hairline `border-b` flat accordion with Phosphor `+`/`−` icons) |
| `/studio` | **Sanity CMS Studio** | Embedded mobile-friendly CMS workspace (auth handled by Sanity OAuth; `noindex` header enforced). |

---

## 4. Anti-Slop Design System Specification

### 4.1 Design Read & Configuration Dials
> **Design Read:** *Institutional web profile for Indonesian parents and prospective santri of Pondok Pesantren Al-Muflihin (Cirebon), using an Editorial Academic Heritage language built on Tailwind v4 and a strict flat zero-gradient system (`design-taste-frontend` + `minimalist-ui`).*

- **`DESIGN_VARIANCE: 6`** — Deliberate editorial asymmetry and varied section compositions without chaotic gimmicks.
- **`MOTION_INTENSITY: 7`** — Scroll-scrubbed campus walkthrough, calm parallax, shared-layout tabs, tactile interactions; strictly motivated and `60fps` GPU-safe.
- **`VISUAL_DENSITY: 3`** — Generous macro-whitespace (`py-20` to `py-28` on desktop), calm institutional authority, zero cluttered dashboards.

### 4.2 Absolute Negative Constraints (Banned Elements & Scoped Zone Boundary)
1. **Scoped Zone 1 / Zone 2 Boundary (Approved Hybrid Editorial-Cinematic Lock):**
   - **Zone 1 (Beranda `/` Full-Bleed Opening & 24-Hour Campus Flight Stage ONLY):** Permits edge-only protective legibility scrims (`rgba(11, 33, 25, 0.56)` fading cleanly to transparent across the center photo), translucent architectural hotspot tags (`rgba(11, 33, 25, 0.78)`), and a single adaptive transparent-to-light navbar transition on `/`.
   - **Zone 2 (Lower Beranda & All 7 Secondary Routes):** **ZERO Gradients** (`linear-gradient`, `radial-gradient`, `conic-gradient`, mesh blobs banned), zero text overlaid on content photos, and flat architectural surfaces only.
2. **No Generic AI Palette:** Rejects both the draft's neon-gold/dark-emerald AI template AND the cliché beige-brass-espresso (`#FAF8F4` / `#B08D57`) default.
3. **Page Theme Lock (Light Editorial-Only):** Single cohesive light surface system across all routes—no jarring mid-scroll full-dark mode switches (only the single closing PSB CTA band and footer use solid Deep Forest `#133A2C` as an intentional institutional anchor).
4. **No Heavy Shadows or Glassmorphism Soup:** No `shadow-md`, `shadow-lg`, `shadow-xl`. Surfaces separate via crisp `1px solid #E4E6E3` hairline borders and surface value shifts.
5. **No Banned Fonts or Icons:** Zero `Inter`, `Roboto`, `Open Sans`, `Fraunces`, `Instrument Serif`, `lucide-react`, hand-rolled decorative SVGs, or emojis in UI/copy.
6. **Zero Em-Dashes (`—`) in Live Website UI Copy:** Headlines, eyebrows, pills, body text, quotes, captions, and buttons on the website use clean commas, colons, periods, or middots (`·`) instead of em-dashes.

### 4.3 Color Tokens (Tailwind v4 `@theme`)

```css
@import "tailwindcss";

@theme {
  /* Surfaces — Architectural Bone & Stone (Zero Gradients) */
  --color-canvas: #FAFAF9;
  --color-surface: #FFFFFF;
  --color-surface-subtle: #F3F4F2;
  --color-border: #E4E6E3;
  --color-border-strong: #CDD2CC;

  /* Ink — High-Contrast Charcoal & Graphite */
  --color-ink: #111513;
  --color-ink-muted: #525A56;
  --color-ink-subtle: #6E7772;

  /* Single Locked Brand Accent (Used at 10-15% Max Viewport Area) */
  --color-brand: #133A2C;
  --color-brand-hover: #0D2A20;
  --color-brand-soft: #EAF2EE;

  /* Muted Semantic Status Tints (Badges & Inline Alerts Only) */
  --color-status-open-bg: #EAF2EE;
  --color-status-open-fg: #133A2C;
  --color-status-warn-bg: #F7F1DF;
  --color-status-warn-fg: #7A5400;
  --color-status-error-bg: #FBEAEA;
  --color-status-error-fg: #992B2B;

  /* Typography */
  --font-serif: var(--font-newsreader), Georgia, serif;
  --font-sans: var(--font-plus-jakarta), system-ui, sans-serif;
  --font-arabic: var(--font-amiri), serif;
  --font-mono: var(--font-jetbrains-mono), monospace;
}
```

### 4.4 Typography, Shape & Structural Locks
- **Display Serif (`Newsreader`):** Hero H1 (`text-4xl md:text-5xl lg:text-6xl`, `tracking-[-0.025em]`, `leading-[1.1]`), Section H2 (`text-3xl md:text-4xl`). Any italic display word with descenders (`y g j p q`) enforces `leading-[1.15]` + `pb-1` clearance.
- **UI & Body Sans (`Plus Jakarta Sans`):** Body `16px` (`leading-[1.65]`, `max-w-[65ch]`), navigation, buttons, forms, and `tabular-nums` for all metrics, dates, and fees.
- **Arabic Calligraphic Script (`Amiri`):** Used strictly with `dir="rtl"` and `lang="ar"` for the institution Arabic name (`مَعْهَدُ الْمُفْلِحِينَ الْإِسْلَامِي`) and welcome greeting (`أَهْلًا وَسَهْلًا...`).
- **Monospace (`JetBrains Mono`):** Schedule timestamps (`04.00 WIB`), publication dates, academic year tags, and dev placeholder Shot IDs.
- **Shape Consistency Lock:**
  - Cards & media frames: `rounded-[8px]` (`border border-border`)
  - Primary/secondary buttons & form inputs: `rounded-[6px]` (single-line desktop label, never wrapped, WCAG AA `≥ 4.5:1` contrast)
  - Micro status badges only: `rounded-full px-2.5 py-0.5 text-xs`
- **Navigation & Hero Hard Caps:**
  - Sticky header height `≤ 72px`, single-line desktop nav (6 concise links + 1 solid `Daftar PSB` button; clean drawer below `1024px`).
  - Hero top padding `≤ pt-24`, `min-h-[100dvh]`, maximum 4 text elements (Arabic title/eyebrow, Headline ≤ 2 lines, Subtext ≤ 20 words, 1 Primary + 1 Secondary CTA), visible without scrolling.
- **Interactive UI States (Mandatory on Every Feature):**
  - **Loading:** Shape-matched flat stone skeletons (`bg-surface-subtle animate-pulse`), never generic spinner overlays.
  - **Empty:** Calm editorial state (e.g., *"Belum ada agenda mendatang yang dijadwalkan saat ini."*).
  - **Error:** Inline form field errors below inputs (never placeholder-as-label; label always above input with `gap-2`), graceful CMS fallback banner if fetch fails.
  - **Tactile:** `:active` buttons apply `scale-[0.98]` over `150ms`.

---

## 5. Signature Feature: Scroll-Scrubbed Campus & 24-Hour Routine Walkthrough

Positioned directly beneath the Hero & Key Metrics band on Beranda (`/`), titled **"Sehari di Al-Muflihin"** (CMS-editable).

### 5.1 Narrative Chapters (4 Default Scenes — All Editable in Sanity)

| Scene | Time Stamp | Chapter Title | Visual Focus (Zoom & Scene Swap) | Narrative Focus |
| :--- | :--- | :--- | :--- | :--- |
| **01** | `04.00 WIB` | **Masjid & Pembinaan Ibadah** | `STORY-01` — Masjid Pondok di waktu pagi/subuh | Shalat Tahajjud, Subuh berjamaah, dzikir pagi, dan halaqah Hifdzul Qur'an. |
| **02** | `07.00 WIB` | **Ruang Kelas & Manhaj TMI** | `STORY-02` — Kegiatan belajar kelas TMI & bahasa | Kurikulum terpadu SMP/MA (Manhaj Darunnajah & Gontor), pembiasaan Bahasa Arab & Inggris aktif, serta kajian kitab kuning. |
| **03** | `14.00 WIB` | **Tur Asrama & Fasilitas Pondok** | `STORY-03` — Asrama santri / perpustakaan / lingkungan hunian | Room tour ruang tinggal santri yang bersih, tertib, diawasi musyrif/musyrifah 24 jam, lengkap dengan fasilitas belajar. |
| **04** | `16.00 – 21.00 WIB` | **Ekstrakurikuler & Kepemimpinan** | `STORY-04` — Kegiatan sore OSAM / olahraga / muhadhoroh | Pembinaan karakter berdikari lewat Pramuka, Taekwondo, seni, pidato tiga bahasa (Muhadhoroh), dan belajar malam terbimbing. |

### 5.2 Visual Composition & Responsive Behavior (Zero Gradients)
- **Desktop (`≥ 1024px`) — Split Sticky Editorial Stage:**
  - Outer tall scroll container (`relative`, height driven naturally by 4 generously spaced story blocks on the left `col-span-5`, each `min-h-[65dvh]` flex-centered).
  - Right column (`col-span-7`) holds a `sticky top-24` architectural media container (`aspect-[4/3]`, `rounded-[8px]`, `border border-border`, `overflow-hidden`, `bg-surface-subtle`).
  - As the user scrolls continuously down the left story blocks, the right sticky photo executes:
    1. **Scroll-linked zoom-in / zoom-out parallax:** Each active photo subtly scales across its scroll segment (`scale: 1.0 → 1.10 → 1.02` via `useScroll` + `useSpring` + `useTransform`) so the mosque/room feels alive and dimensional.
    2. **Crisp crossfade + subtle depth handoff:** At each chapter transition boundary, the outgoing scene eases out (`opacity: 1 → 0`, slight zoom-out) while the incoming scene eases in (`opacity: 0 → 1`, gentle zoom-in from `1.06 → 1.0`).
    3. **Minimal bottom progress rail:** A solid `2px` hairline progress indicator inside the right column frame footer showing `01 / 04 · 04.00 WIB` (solid `#FFFFFF` bar below the image—zero overlay text on top of photos!).
- **Mobile (`< 768px`) — Compact Sticky Top Media Stage:**
  - Sticky compact photo stage (`sticky top-[68px] z-20`, `aspect-[16/10]`, solid `#FAFAF9` gutter) sits cleanly at the top while parents scroll naturally through the 4 story cards underneath with native touch physics.
  - Zoom amplitude dampened (`1.0 → 1.05`) for zero jitter on mid-range Android GPUs.
- **Reduced Motion (`prefers-reduced-motion: reduce`):**
  - Disables all scroll-linked scaling and Lenis smoothing; renders each of the 4 scenes cleanly paired with its static image and narrative block.

### 5.3 Engineering Pattern (Pure `motion` + CSS `sticky`, Zero GSAP)
- Implemented inside an isolated `'use client'` leaf: `src/features/profil/ui/CampusWalkthroughStory.tsx`.
- Uses `useScroll({ target: containerRef, offset: ["start start", "end end"] })` + `useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.2 })` + `useTransform` mapped cleanly to each scene's `[start, end]` range.
- **Hard Guardrails:**
  - **NEVER** attach `window.addEventListener("scroll")`.
  - **NEVER** call `useState` on continuous scroll progress ticks (all scale/opacity bindings run directly on `MotionValue`s outside React re-renders).
  - Animate **only** GPU-composited `transform` and `opacity`.
  - Preload/priority-hint `STORY-01` cleanly and use `sizes="(min-width: 1024px) 55vw, 100vw"` so 4G phones only download right-sized WebP/AVIF images from Sanity CDN.

---

## 6. Dynamic Content Architecture & Sanity CMS Schemas

Sanity Studio is embedded at `/studio` with **Bahasa Indonesia** titles, field descriptions, and a clean single-column mobile desk structure separating **Pengaturan Utama (Singletons)** from **Konten Berkala (Collections)**.

### 6.1 Collection & Singleton Schemas

| Schema ID | Kind | Indonesian Studio Label | Key Fields & Rules |
| :--- | :--- | :--- | :--- |
| `warta` | Collection | **Warta & Berita** | `title` (req), `slug` (auto), `category` (`Pendaftaran PSB` \| `Prestasi` \| `Akademik TMI` \| `Kegiatan Santri` \| `Pengumuman`), `publishedAt` (datetime), `authorName`, `excerpt` (max 160 chars), `coverImage` (image + hotspot + alt), `body` (Portable Text with inline images & headings), `featured` (boolean). |
| `agenda` | Collection | **Agenda & Event Pesantren** | `title` (req), `slug`, `category` (`Akademik` \| `PSB` \| `OSAM` \| `Hari Besar Islam` \| `Umum`), `startDate` (datetime WIB), `endDate` (optional datetime WIB), `location`, `summary`, `posterImage` (optional + alt), `infoUrl` (optional WA/link). *Frontend auto-splits `Akan Datang` vs `Telah Selesai` using `Asia/Jakarta` timezone.* |
| `prestasi` | Collection | **Prestasi (Hall of Fame)** | `title` (req), `recipientName` (req), `category` (`Prestasi Santri` \| `Prestasi Guru`), `level` (`Kabupaten` \| `Provinsi` \| `Nasional` \| `Internasional`), `eventName`, `location`, `achievedAt` (date), `proofImage` (image + hotspot + alt), `featured` (boolean). |
| `galeri` | Collection | **Galeri Foto & Video** | `title` (req), `mediaType` (`Album Foto` \| `Video YouTube`), `category` (`Kampus` \| `Akademik` \| `Kegiatan Santri` \| `Prestasi`), `capturedAt`, `photos[]` (array of images + captions + alt — when `Album Foto`), `youtubeUrl` + `customThumbnail` (when `Video YouTube`). |
| `pengaturanPsb` | Singleton | **Pengaturan PSB** | `academicYear` (e.g. `2026/2027` or `2027/2028`), `isOpen` (boolean), `statusBadgeText`, `waves[]` (`name`, `startDate`, `endDate`, `status`: `Akan Datang` \| `Dibuka` \| `Ditutup`, `note`), `registrationFeeText` (e.g. `Rp 250.000`), `feeBreakdown[]`, `requirements[]` (string list), `brochurePdf` (file `.pdf`), `brochurePng` (image), `brochureHighlights[]`, `panitiaWhatsapp` (`6282120275420`), `panitiaLabel`. |
| `pengumuman` | Singleton | **Banner Pengumuman Penting** | `isActive` (boolean), `message` (max 110 chars), `ctaLabel` (optional), `ctaHref` (optional), `expiresAt` (optional datetime — auto-hides after expiry). |
| `profilPesantren` | Singleton | **Profil, Tur Kampus & FAQ** | `institutionName`, `arabicName`, `arabicGreeting`, `tagline`, `shortSummary`, `foundedYear`, `stats[]` (`label`, `value`, `unit`), `heroImage`, `walkthroughChapters[]` (4 scenes: `timeLabel`, `title`, `description`, `highlights[]`, `image`, `shotId`), `historyBody`, `vision`, `missions[]`, `pancaJiwa[]`, `mottos[]` (`idTitle`, `enSubtitle`, `description`), `featuredPrograms[]` (18 programs grouped by category), `extracurriculars[]`, `dailySchedule[]` (`period`, `time`, `activity`), `facilities[]`, `address`, `googleMapsEmbedUrl`, `googleMapsDirectUrl`, `phoneDisplay`, `socialLinks[]`, `faqs[]` (`question`, `answer`). |

### 6.2 On-Demand Revalidation (ISR) Flow
1. Every Next.js GROQ query attaches semantic cache tags (e.g., `tags: ['warta']`, `tags: ['psb']`, `tags: ['profil']`).
2. Sanity Webhook listens to `create`, `update`, and `delete` events and sends a signed POST request to `/api/revalidate`.
3. `/api/revalidate` validates the HMAC signature using `SANITY_REVALIDATE_SECRET` (`next-sanity/webhook`), inspects `_type`, and calls `revalidateTag(...)`.
4. Live pages update globally in **1–3 seconds** with zero full-site rebuilds.

---

## 7. PSB Registration → WhatsApp Flow & Privacy Spec

### 7.1 Lean 6-Field Form Schema (Zero NIK Collected)

| # | Field Label (Bahasa Indonesia) | Input Type | Zod Validation |
| :--- | :--- | :--- | :--- |
| 1 | `Nama Lengkap Calon Santri` | Text | Required, min 3 chars, max 80 chars |
| 2 | `Jenis Kelamin` | Segmented Radio (`Putra` / `Putri`) | Required enum |
| 3 | `Jenjang Pendidikan Tujuan` | Select (`SMP / Kelas 1 TMI (Lulusan SD/MI)` · `MA / Kelas 4 TMI (Lulusan SMP/MTs)`) | Required enum |
| 4 | `Asal Sekolah` | Text | Required, min 3 chars, max 100 chars |
| 5 | `Kota / Kabupaten Asal` | Text | Required, min 2 chars, max 60 chars |
| 6 | `Nama Orang Tua / Wali` | Text | Required, min 3 chars, max 80 chars |

### 7.2 WhatsApp Message Template & Fallback UX
On valid submission, client builds a properly `encodeURIComponent`-encoded URL targeting the CMS-configured `panitiaWhatsapp`:

```text
Assalamu'alaikum Wr. Wb.
Panitia PSB Pondok Pesantren Al-Muflihin Cirebon,

Saya ingin mendaftarkan / menanyakan informasi PSB Tahun Ajaran {academicYear}:

- Nama Calon Santri: {studentName}
- Jenis Kelamin: {gender}
- Jenjang Tujuan: {educationLevel}
- Asal Sekolah: {originSchool}
- Kota/Kabupaten: {city}
- Nama Orang Tua/Wali: {guardianName}

Mohon arahan langkah pendaftaran selanjutnya. Terima kasih.
```

**Resilience & UX Details:**
- Opens `https://wa.me/{sanitizedNumber}?text={encoded}` cleanly in a new tab (or native WhatsApp app on mobile).
- Displays an inline confirmation state with a secondary **"Salin Format Pendaftaran"** button (clipboard copy + confirmation toast) in case desktop WhatsApp Web is blocked or not installed.
- Explicit calm privacy note under the form: *"Data formulir ini langsung dikirim ke WhatsApp resmi Panitia PSB dan tidak disimpan di database publik."*
- Fires a lightweight custom analytics event (`psb_whatsapp_submit`) containing only non-PII metadata (`educationLevel`, `gender`).

---

## 8. Clean Code Architecture (Mobile-Developer-Friendly)

Structured as **Feature-Sliced Clean Architecture**, directly analogous to modular Flutter / Android (Domain → Data/Repository → UI Widgets):

```text
al-muflihin-web/
├── .github/workflows/
│   └── ci.yml                       # Typecheck, Biome lint, Vitest, Next build, Docker check
├── docker/
│   ├── Dockerfile                   # Multi-stage Node 22 Alpine (Next.js standalone)
│   └── docker-compose.yml           # Local/VPS staging mirror runner + healthcheck
├── public/
│   └── brand/                       # Official crest logo (SVG/PNG) & favicon set
├── src/
│   ├── app/                         # Next.js App Router (Thin route entrypoints only)
│   │   ├── (site)/                  # Public layout group (Header, Lenis, Footer, AnnouncementBar)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx             # / (Beranda)
│   │   │   ├── profil/page.tsx
│   │   │   ├── pendidikan/page.tsx
│   │   │   ├── prestasi/page.tsx
│   │   │   ├── warta/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   ├── galeri/page.tsx
│   │   │   ├── psb/page.tsx
│   │   │   └── kontak/page.tsx
│   │   ├── studio/[[...tool]]/      # Embedded Sanity Studio
│   │   ├── api/
│   │   │   ├── health/route.ts      # GET /api/health (FDE liveness/readiness JSON)
│   │   │   └── revalidate/route.ts  # POST /api/revalidate (HMAC-verified Sanity ISR)
│   │   ├── opengraph-image.tsx      # Dynamic default OG preview card for WhatsApp
│   │   ├── robots.ts                # Disallow all on staging; allow all on prod
│   │   └── sitemap.ts               # Dynamic XML sitemap including /warta/[slug]
│   ├── features/                    # Self-contained vertical feature modules
│   │   ├── profil/                  # domain/ (types), data/ (queries), ui/ (Hero, CampusWalkthroughStory)
│   │   ├── pendidikan/              # TMI timeline, 18 Programs tabs, Daily Schedule
│   │   ├── prestasi/                # Filterable Hall of Fame + Lightbox
│   │   ├── warta/                   # News list, PortableText renderer, Agenda WIB splitter
│   │   ├── galeri/                  # Photo albums + YouTube Poster Facade
│   │   ├── psb/                     # Waves, Brochure card, 6-field Zod form + WA URL builder
│   │   └── kontak/                  # Fixed Maps Embed, Socials, Flat FAQ Accordion
│   ├── data/
│   │   └── mock/                    # Phase 1 typed dummy seed repository (swapped to Sanity in Phase 2)
│   ├── sanity/                      # Phase 2 CMS configuration & generated types
│   │   ├── env.ts
│   │   ├── client.ts                # Typed Sanity fetch wrapper with ISR cache tags
│   │   ├── image.ts                 # @sanity/image-url helper with focal-point crop
│   │   ├── structure.ts             # Mobile-friendly Bahasa Indonesia Studio Desk
│   │   ├── schemas/                 # 7 schema files
│   │   └── types.generated.ts       # Auto-generated via `sanity typegen`
│   └── shared/                      # Cross-cutting primitives (Zero business logic)
│       ├── config/env.ts            # Zod-validated env vars
│       ├── lib/formatters.ts        # WIB date formatting, WhatsApp URL sanitizer
│       ├── motion/                  # LenisProvider (desktop-only), Reveal, ParallaxFrame
│       └── ui/                      # Button, Container, PlaceholderFrame, Skeleton, Navbar, Footer
└── tests/
    ├── unit/                        # Vitest: WA formatter, PSB Zod schema, WIB Agenda logic
    └── e2e/                         # Playwright: responsive layout & PSB form flow
```

**Architectural Rules:**
- **Pages (`src/app/`) stay thin:** They fetch data via `features/*/data` in Server Components and compose `features/*/ui` sections.
- **Repository Adapter Seam (Zero Throwaway UI):** Phase 1 backs `features/*/data` with typed dummy seed data (`src/data/mock/`) matching exact domain interfaces. Phase 2 swaps only the repository adapter to Sanity GROQ queries with zero UI rewrites.
- **RSC by default:** Only interactive widgets (scroll walkthrough, filter tabs, lightbox, YouTube facade, PSB form, mobile drawer, Lenis) carry `'use client'` at the smallest leaf boundary.
- **No cross-feature spaghetti:** Features import only from `src/shared/*` and their own `domain/` / `data/` adapters, never reaching into another feature's internals.

---

## 9. Infrastructure, `.ponpes.id` Staging/Prod & FDE DevOps Blueprint

### 9.1 Environments & Domain Topology

| Environment | URL | Git Branch | Sanity Dataset | Search Indexing | Protection |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Production** | `https://almuflihin.ponpes.id` (`www` → 301 apex) | `main` | `production` | Indexed (`sitemap.xml` + GSC) | Cloudflare DNS + HTTPS Full (Strict) |
| **Staging** | `https://staging.almuflihin.ponpes.id` | `staging` | `staging` | **Blocked** (`X-Robots-Tag: noindex, nofollow` + `robots.ts` Disallow `/`) | Vercel Deployment Protection (optional password/auth) |
| **Local / FDE VPS Mirror** | `http://localhost:3000` (or optional VPS) | feature branches | `staging` | Blocked | Docker multi-stage standalone + `/api/health` |

### 9.2 `.ponpes.id` Domain & Cloudflare DNS Setup Runbook
1. **Register Domain:** Purchase `almuflihin.ponpes.id` (~Rp 55k–110k/year) via an accredited Indonesian PANDI registrar (Rumahweb, DomaiNesia, Biznet Gio, or IDCloudHost). Prepare required pesantren verification documents: KTP Pengurus + SK Kemenag / NSPP / Surat Permohonan Pimpinan Pondok.
2. **Delegate DNS to Cloudflare (Free):** Add `almuflihin.ponpes.id` in Cloudflare, copy the two Cloudflare nameservers into the PANDI registrar dashboard, enable SSL/TLS mode **Full (Strict)** and Always Use HTTPS.
3. **Connect Custom Domains in Vercel:**
   - Assign `almuflihin.ponpes.id` + `www.almuflihin.ponpes.id` to Vercel **Production (`main`)** and add the exact `A` / `CNAME` records in Cloudflare (DNS-only / grey cloud initially until Vercel SSL certificate issues cleanly).
   - Assign `staging.almuflihin.ponpes.id` to Vercel **Preview (`staging` branch)** and add its `CNAME` record in Cloudflare.
4. **Configure Webhooks & Analytics:**
   - Create two Sanity webhooks: `production` dataset → `https://almuflihin.ponpes.id/api/revalidate`, and `staging` dataset → `https://staging.almuflihin.ponpes.id/api/revalidate`.
   - Verify `almuflihin.ponpes.id` in **Google Search Console**, submit `/sitemap.xml`, and enable **Cloudflare Web Analytics** + **Vercel Analytics**.

### 9.3 FDE DevOps Deliverables & Monthly Cost Breakdown
- **`docker/Dockerfile`:** 3-stage build (`deps` → `builder` → minimal non-root `runner` using Next.js `output: "standalone"`), image size `< 180MB`.
- **`GET /api/health`:** Returns HTTP `200` with `{ status: "ok", environment, sanityDataset, timestamp }` for container/load-balancer readiness probes.
- **GitHub Actions (`.github/workflows/ci.yml`):** Runs on every PR & push to `staging`/`main` — `pnpm typecheck` → `pnpm lint` (Biome) → `pnpm test` (Vitest) → `pnpm build` → Docker image build check.

| Service | Plan | Recurring Cost |
| :--- | :--- | :--- |
| `.ponpes.id` Domain (PANDI Registrar) | Annual | **~Rp 55.000 – Rp 110.000 / year** |
| Cloudflare DNS & Web Analytics | Free | **Rp 0 / month** |
| Vercel Hosting (Prod + Staging) & Analytics | Hobby / Free | **Rp 0 / month** |
| Sanity CMS (`production` + `staging` datasets, 100GB assets) | Free | **Rp 0 / month** |
| GitHub Actions CI/CD | Free Tier | **Rp 0 / month** |
| **Total Expected Running Cost** | — | **~Rp 55k–110k / year only** |

---

## 10. Anti-Slop Multi-Agent & Installed Skills Quality-Gate Workflow

To actively eliminate AI slop during development—having an agent test live UI/UX, critique design, and direct the developer agent to fix defects—every vertical slice must pass this **4-Role Review Loop** powered by skills already installed in your Antigravity environment:

```mermaid
flowchart LR
    Build["Role 1: Builder Agent (design-taste-frontend + minimalist-ui + context7-mcp + ponytail)"] --> Test["Role 2: Live UI/UX Tester (browser subagent: 1440px & 390px)"]
    Test --> Critic["Role 3: Anti-Slop Design & A11y Critic (design-taste-frontend Pre-Flight + impeccable + a11y-debugging)"]
    Critic -- "P0 / P1 Defects Found" --> Build
    Critic -- "0 P0/P1 Visual Defects" --> Gate["Role 4: Code, Perf & Security Gatekeeper (ponytail-review + security-audit + debug-optimize-lcp)"]
    Gate -- "Approved" --> Deploy["Merge to staging -> Verify -> Promote to main"]
```

### Role-to-Skill Mapping (Already Installed)

| Agent Role | How to Run | Installed Skills & Tools Activated | Concrete Output & Exit Gate |
| :--- | :--- | :--- | :--- |
| **Role 1: Developer / Builder Agent** | Main agent or `self` subagent | `design-taste-frontend`, `minimalist-ui`, `context7-mcp` (live Next.js/Tailwind v4/Sanity/Motion docs), `ponytail`, `full-output-enforcement` | Clean, zero-stub TypeScript feature slice following `@theme` tokens & Clean Architecture. |
| **Role 2: Live UI/UX Tester Agent** | `browser` subagent | Live browser on `http://localhost:3000` or `staging.almuflihin.ponpes.id` | Captures full-page & viewport screenshots at **Desktop (`1440×900`)** and **Mobile (`390×844`)**, scrolls through the 4-chapter Campus Walkthrough (`04.00 → 21.00`), submits the 6-field PSB form to verify WhatsApp URL encoding, checks `/kontak` Google Maps embed renders cleanly with **zero console/CORS errors**. |
| **Role 3: Anti-Slop Design & A11y Critic Agent** | Dedicated reviewer subagent | `design-taste-frontend` (Section 14 Pre-Flight Check), `impeccable`, `a11y-debugging`, `chrome-devtools` | Audits screenshots + DOM against hard anti-slop rules (see checklist below) and outputs a strict defect list (`P0` blocker / `P1` polish / `P2` nice-to-have) back to Role 1. Loop repeats until **zero `P0/P1` defects** remain. |
| **Role 4: Code, Perf & Security Gatekeeper** | Dedicated reviewer subagent | `ponytail-review`, `security-audit`, `debug-optimize-lcp` | Audits Clean Architecture boundaries, RSC vs `'use client'` leaks, Sanity webhook HMAC validation, staging `noindex` headers, and Core Web Vitals (`LCP < 2.5s`, `CLS < 0.1`) before promoting `staging` → `main`. |

### Hard Anti-Slop Design Gate Checklist (Used by Role 3 Critic)
- [ ] **Zero gradients** (`linear-gradient` / `radial-gradient` count = `0`) and zero heavy drop shadows (`shadow-md/lg/xl` = `0`).
- [ ] **Zero em-dashes (`—`)** and zero emojis across all rendered Indonesian UI strings.
- [ ] **Hero fits `min-h-[100dvh]`** (`pt-24` max, ≤ 4 text elements, H1 ≤ 2 lines, subtext ≤ 20 words, primary CTA visible without scrolling).
- [ ] **Desktop navbar on 1 line** (`≤ 72px` height), no wrapped CTA labels at desktop.
- [ ] **Eyebrow Restraint:** Uppercase tracked micro-labels count `≤ ceil(sections / 3)` per page.
- [ ] **No Repeated Section Layouts** on the same page; no split-header bloat; no 18-row `divide-y` dumps.
- [ ] **Color & Shape Lock:** Single Deep Forest `#133A2C` accent consistently applied; consistent `8px` frame / `6px` button radius scale.
- [ ] **Scroll-Zoom Walkthrough Verified:** Smooth zoom-in/out & crossfade across all 4 chapters on desktop + non-trapping compact sticky stage on mobile `390px` + clean static fallback under `prefers-reduced-motion`.
- [ ] **WCAG AA Contrast (`≥ 4.5:1`)** on all buttons, form labels, inputs, and error messages; zero horizontal overflow on `390px`.
- [ ] **Maps & Console Clean:** Zero `"Place info couldn't load"` box on `/kontak`; zero React hydration or network errors.

> [!TIP]
> When you are ready to build from this PRD, you can invoke `/teamwork` (or `/boost`) so we run the Builder → Live Browser Tester → Anti-Slop Design Critic → Security/Perf Gatekeeper loop systematically on every milestone.

---

## 11. Seed Content Import & `[VERIFY]` Audit Manifest

All visible content from your Gemini preview will be imported as structured initial seed data into Sanity `staging` (and tagged `[VERIFY]` for your final sign-off with Pengurus Pondok before promoting to `production`).

| Content Domain | Seed Data Extracted from Gemini Preview | Verification Status |
| :--- | :--- | :--- |
| **Institution Identity** | `Pondok Pesantren Al-Muflihin` · Arabic: `مَعْهَدُ الْمُفْلِحِينَ الْإِسْلَامِي` · Greeting: `أَهْلًا وَسَهْلًا بِكُمْ فِي مَعْهَدِ الْمُفْلِحِينَ الْإِسْلَامِي` | `[VERIFY]` spelling & dash (`Al Muflihin` vs `Al-Muflihin`) |
| **Tagline & Manhaj** | *"Menjadi Pesantren Unggulan Pencetak Generasi Shalih, Cerdas dan Berprestasi."* · Sistem TMI 6 tahun (SMP/MTs & SMA/MA), Manhaj Darunnajah & Gontor | `[VERIFY]` official wording |
| **Address & Contact** | `Jln. Soekarno Hatta Blok Belong, Desa Gebang Ilir, Kec. Gebang, Kab. Cirebon, Jawa Barat 45191` · Sekretariat PSB WA: `+62 821-2027-5420` · Socials: IG, YT, TikTok, FB, WA | `[VERIFY]` exact address, coordinates & active social URLs |
| **Key Metrics** | Sistem TMI Sejak: `2003` · Santri Aktif: `648` · Alumni: `1.485` · Dewan Asatidz: `68` | `[VERIFY]` latest official counts |
| **Misi, Panca Jiwa & Motto** | 4 Misi points · 5 Panca Jiwa (*Keikhlasan, Kesederhanaan, Ukhuwah Islamiyah, Berdikari, Kebebasan*) · 4 Motto (*Berbudi Tinggi / Noble Character, Berbadan Sehat / Sound Body, Berpengetahuan Luas / Broad Knowledge, Berpikiran Bebas / Independent Mind*) | `[VERIFY]` exact 4 Misi texts |
| **Prestasi (3 Seed Items)** | 1) Kontingen Taekwondo Putri U-16 (3 Medali Emas Nasional, Yogyakarta, 2025-11-18)<br>2) Kafilah Tilawah Al-Qur'an (Juara 1, 2 & 3 MTQ ke-51 Kab. Cirebon, 2025-10-24)<br>3) Ustadz Ahmad Fauzi, S.Pd.I (Juara 1 Inovasi Kitab Kuning Prov. Jabar, 2026-02-12) | `[VERIFY]` real vs placeholder achievements |
| **Warta (4 Seed Summaries)** | 1) Pembukaan PSB TA 2026/2027 (`2025-09-15`)<br>2) Kontingen Taekwondo Raih Medali Emas (`2025-11-20`)<br>3) Micro Teaching & PPM Santri Akhir TMI (`2026-02-05`)<br>4) Pagelaran Seni Panggung Gembira & Khutbatul Arsy (`2026-07-28`) | `[IMPORT/VERIFY]` — full `Baca Selengkapnya` article bodies were behind Gemini's isolated iframe; seed structured templates ready for paste/edit |
| **18 Program Unggulan & Ekskul** | Referenced in Profil tabs (`18 Program Unggulan`, `Ekstrakurikuler & Kegiatan Mingguan`) | `[IMPORT/VERIFY]` — inactive tabs inside Gemini's isolated iframe; paste source list or populate directly in Sanity Studio |
| **PSB Waves, Fees & Brochure** | Gelombang 1 (`15 Sep – 12 Des`), Gelombang 2 (`16 Des – 14 Mar`), Gelombang 3 (`17 Mar – 30 Jun`) · Biaya Pendaftaran: `Rp 250.000` · 8 Persyaratan · Brosur PNG & PDF + 4 checklist items | `[VERIFY]` target Tahun Ajaran (`2026/2027` vs `2027/2028`), active wave dates, and actual brochure PDF/PNG files |
| **Agenda / Events (New)** | Initial seed entries (e.g., *Pembukaan PSB*, *Khutbatul Arsy*, *Panggung Gembira*, *Ujian TMI*) | `[VERIFY]` actual academic calendar dates |

---

## 12. Master Photo & Video Shot List (Placeholder-to-Real Manifest)

During development and staging, every visual slot renders a clean, warm-stone architectural **Placeholder Frame** (`PlaceholderFrame` component) displaying its exact **Shot ID**, **Aspect Ratio**, and **Subject Guide** so layout rhythm, typography contrast, and parallax motion are verified cleanly—then replaced 1-to-1 via Sanity Studio before launch.

### 12.1 Priority 1 — Must-Have Assets to Launch (13 Assets)

| Shot ID | Page / Slot | Aspect Ratio | Orientation | Min Resolution | Subject & Art Direction Guide |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `BRAND-01` | Navbar, Footer, Favicon, OG Card | `1:1` | Square | Vector SVG or `1024×1024` transparent PNG | Official shield crest logo of Pondok Pesantren Al-Muflihin. |
| `HERO-01` | `/` Beranda Hero Right Stage | `4:3` or `16:10` | Landscape | `2000×1500` | Wide morning/golden-hour architectural shot of Al-Muflihin main campus courtyard or iconic building with clean framing (avoid cluttered power lines). |
| `STORY-01` | `/` Scroll Walkthrough Scene 1 (`04.00`) | `4:3` | Landscape | `2000×1500` | **Masjid Pondok Pesantren Al-Muflihin** — calm morning architectural facade or interior jamaah atmosphere with strong depth for smooth zoom-in parallax. |
| `STORY-02` | `/` Scroll Walkthrough Scene 2 (`07.00`) | `4:3` | Landscape | `2000×1500` | **Ruang Kelas / Pembelajaran TMI** — santri actively studying in uniform / Arabic-English class or kitab kuning session, natural window light. |
| `STORY-03` | `/` Scroll Walkthrough Scene 3 (`14.00`) | `4:3` | Landscape | `2000×1500` | **Tur Asrama & Fasilitas (Room Tour)** — neat, bright santri dormitory corridor/room, library, or clean communal study/dining area. |
| `STORY-04` | `/` Scroll Walkthrough Scene 4 (`16.00–21.00`) | `4:3` | Landscape | `2000×1500` | **Ekstrakurikuler & Kepemimpinan** — energetic documentary shot of Pramuka, Taekwondo, Muhadhoroh speech, or OSAM group activity. |
| `PROG-01` | `/` Bento Tile & `/pendidikan` Header | `16:9` | Landscape | `1600×900` | Santri engaging in Hifdzul Qur'an / Tahfidz circle in masjid or pendopo. |
| `PROG-02` | `/` Bento Tile — Bahasa & TMI | `4:3` | Landscape | `1400×1050` | Santri practicing Muhadhoroh (public speaking) or language conversation. |
| `PRESTASI-01..03` | `/prestasi` & `/` Top 3 Cards (3 photos) | `4:3` | Landscape | `1200×900` each | Real award ceremony photos or cleanly scanned/photographed official certificates/trophies for the top 3 achievements. |
| `WARTA-01..02` | `/warta` Featured News (2+ photos) | `16:10` | Landscape | `1600×1000` each | Authentic documentary cover photos for the latest 2–4 published Warta articles. |
| `BROSUR-PDF` + `BROSUR-PNG` | `/psb` Brochure Download Section | Print A4/A3 | Portrait/Fold | High-res PDF (`< 8MB`) + PNG | Official downloadable PSB brochure uploaded directly in Sanity `Pengaturan PSB`. |

### 12.2 Priority 2 — Nice-to-Have Assets for Richer Depth (9 Assets)

| Shot ID | Page / Slot | Aspect Ratio | Orientation | Min Resolution | Subject & Art Direction Guide |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PROFIL-01` | `/profil` History Section | `16:10` | Landscape | `1600×1000` | Aerial / wide campus overview or heritage founding photo of Al-Muflihin. |
| `PIMPINAN-01` | `/profil` Pengasuh / Pimpinan | `3:4` | Portrait | `1200×1600` | Dignified natural-light portrait of Pimpinan Pondok / Pengasuh (Sanity smart-crop preserves headroom). |
| `FASILITAS-01..03` | `/profil` Campus Facilities (3 photos) | `4:3` | Landscape | `1400×1050` each | Dedicated photos of Perpustakaan, Lapangan Olahraga / Aula, and Lab Komputer / Kantin. |
| `AGENDA-01..02` | `/warta` Upcoming Events (2 posters) | `4:5` or `1:1` | Portrait/Square | `1080×1350` | Event posters for upcoming pesantren events (PSB Open House, Panggung Gembira, Khutbatul Arsy). |
| `GALERI-01..06` | `/galeri` Photo Album Starter Set | `4:3` / `3:2` | Landscape | `1400×933` each | 6–12 candid life-at-pesantren documentary photos (no heavy Instagram text frames). |
| `VIDEO-01..02` | `/galeri` YouTube Facade Videos | `16:9` | Landscape | YouTube 1080p URL | Official pesantren profile video / campus drone tour / Panggung Gembira highlight uploaded to Al-Muflihin's YouTube channel (pasted as URL in Sanity—Rp 0 hosting bandwidth). |

> [!TIP]
> **Smartphone Photography Tip for Pesantren Staff:** Shoot horizontally (**Landscape**) for almost every web slot, use natural morning or late-afternoon daylight, avoid harsh flash, and never add decorative text/borders directly onto photos (the website typography handles titles cleanly).

---

## 13. Phased 6–8 Week Implementation Roadmap (Design-First Execution)

> [!IMPORTANT]
> **Design-First Sequencing:** Phase 1 focuses **100% on visual craft, design system tokens, full 8-route UI, and motion choreography** using typed mock seed data (`src/data/mock/`). Zero CMS, backend CRUD, or Docker overhead until you visually preview and approve the live interface in your browser.

| Phase | Timeline | Deliverables | Exit Gate |
| :--- | :--- | :--- | :--- |
| **Phase 1: Design System, Full Interactive UI & Animations Preview (No CMS/Backend)** | Weeks 1–3 | Scaffold Next.js App Router + TypeScript + Tailwind v4 `@theme` tokens (zero gradients) + `src/features/*` Clean Architecture + typed `src/data/mock/` seed repository (using all extracted Gemini copy & `PlaceholderFrame` Shot IDs). Build **all 8 public routes** (`/`, `/profil`, `/pendidikan`, `/prestasi`, `/warta`, `/warta/[slug]`, `/galeri`, `/psb` with working 6-field WhatsApp redirect, `/kontak` with clean Google Maps Embed + FAQ) and **all animations** (Signature 4-Chapter Scroll-Scrubbed Campus Walkthrough `Masjid → Kelas TMI → Asrama Room Tour → Ekskul`, desktop-only `Lenis`, `motion` reveals, `layoutId` filters, lightboxes). | Live `localhost:3000` preview approved by user; **Anti-Slop Multi-Agent Review Loop** (Builder → Browser Tester 1440px/390px → Design/A11y Critic) passes with **0 `P0/P1` defects**. |
| **Phase 2: Dynamic CMS Wiring (Sanity Studio + ISR)** | Weeks 4–5 | Provision Sanity (`production` & `staging` datasets), implement all 7 Bahasa Indonesia schemas + mobile-friendly `/studio` desk + `sanity typegen`. Swap `features/*/data` adapters from `src/data/mock/` to Sanity GROQ queries + signed `/api/revalidate` On-Demand ISR webhook. | Staff can publish Warta, Agenda, Prestasi, Galeri, and PSB config from mobile `/studio` and see live updates in 1–3s with zero UI regressions. |
| **Phase 3: FDE DevOps, Staging/Prod `.ponpes.id`, SEO/OG & Audits** | Week 6 | Add production multi-stage `Dockerfile`, `docker-compose.yml`, `/api/health`, GitHub Actions CI (`typecheck`, Biome, Vitest, Playwright, Docker check). Deploy `staging.almuflihin.ponpes.id` (`noindex`) via Cloudflare DNS. Wire dynamic WhatsApp `opengraph-image.tsx`, `sitemap.ts`, `robots.ts`, Cloudflare + Vercel Analytics. Run `debug-optimize-lcp`, `a11y-debugging`, `ponytail-review`, and `security-audit`. | CI green, staging live & blocked from Google indexing, LCP `< 2.5s`, CLS `< 0.1`, WCAG AA pass, zero security findings. |
| **Phase 4: Content `[VERIFY]`, Real Media Swap & Production Launch** | Weeks 7–8 | Pengurus Pondok signs off `[VERIFY]` Content Table, uploads real photos/brochure per Master Shot List into Sanity `production`, verifies `.ponpes.id` DNS via Cloudflare, promotes `staging` → `main`, and submits sitemap to Google Search Console. | `https://almuflihin.ponpes.id` live with authentic media, verified data, and Rp 0/mo hosting. |
