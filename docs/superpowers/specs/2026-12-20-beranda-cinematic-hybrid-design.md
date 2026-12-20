# Design Specification: Beranda Hybrid Editorial-Cinematic — Pondok Pesantren Al-Muflihin

- **Date:** 2026-12-20
- **Status:** Ready for User Approval (Post Builder-Check Review)
- **Project:** Web Profile Pondok Pesantren Al-Muflihin (Cirebon)
- **Scope:** Deliverables Stage 1 (Full Master Build Prompt + Standalone Interactive HTML Preview of Beranda `/`). Porting into the Next.js App Router codebase and updating `PRD_Pondok_Pesantren_Al_Muflihin.md` / `AGENTS.md` happens as a separate follow-up stage **only after** the user previews and approves the live HTML prototype.

---

## 1. Intent & Why

Pondok Pesantren Al-Muflihin's existing Phase 1 Next.js build (`src/app/(site)/page.tsx` and `src/features/profil/ui/CampusWalkthroughStory.tsx`) establishes clean Editorial Academic Heritage typography and structure, but its scroll feel, transitions, and visual presence remain conservative compared to modern scroll-choreographed architectural and product showcases.

The user wants to fuse the tactile animation craft, scroll feel, visual framing, and interactive button choreography of three reference prototypes into Al-Muflihin's web profile:
1. **Alpine Tower Ride (`alpine-tower-ride.html`):** Full-viewport scroll-scrubbed architectural tour with damped scroll lag, blur-to-sharp entrances, vertical chapter rail, rolling counter, time-of-day scrub timeline, and coordinate-pinned hotspot tags.
2. **Ember & Bun (`burger-stack.html`):** Smooth desktop Lenis pacing, animated horizontal leader-line callouts, clickable `Previous / Next` milestone jump arrows, progress dashes, and a persistent floating quick-action button.
3. **Blendy (`smoothie-slider.html`):** Zero-scroll interactive showcase switcher with top tabs + gliding active underline, measured `970ms` `clip-path` panel wipe, multi-depth horizontal parallax, keyboard/swipe controls, and corner navigation arrows.

The goal is a **dignified, memorable, 4G-friendly pesantren homepage** that earns immediate trust from Indonesian parents (*calon wali santri*) while giving Pengurus Pondok a clear interactive preview before modifying the production Next.js codebase.

---

## 2. Goals, Non-Goals & Anti-Goals

- **Goals**
- Produce two synchronized Stage 1 deliverables:
  1. **Full Master Build Prompt** (`docs/prompts/AL_MUFLIHIN_BERANDA_CINEMATIC_PROMPT.md`) — structured as a **dual-purpose blueprint**:
     - **Parts 1–8 (Zero-Context Standalone Build Spec):** Self-contained, pasteable into any AI builder or human workflow with zero repo context; inlines all design tokens, exact Al-Muflihin seed copy (from `src/data/mock/*`), photo asset manifest, exact keyframe/hotspot/wipe math tables, vanilla JS engine contract, responsive `390px` layout, and acceptance checklist to recreate `beranda-cinematic.html` verbatim.
     - **Part 9 (Repo-Aware Stage 2 Next.js Porting Guide):** Maps each piece onto `src/app/(site)/*`, `src/features/*`, `src/data/mock/*`, `motion/react` pure `MotionValue` pipelines (preserving `AGENTS.md`'s zero scroll-listener / zero scroll-`useState` guardrails), Sanity CMS schemas, and the exact Zone 1 / Zone 2 amendments to `AGENTS.md` and PRD Section 4.
  2. **Standalone Interactive HTML Preview** (`public/preview/beranda-cinematic.html`) — a single self-contained HTML/CSS/JS preview wired to the 10 landscape pesantren photographs in `public/images/temp/` so the user can feel the exact scroll, wipe, hover, and button interactions in desktop (`1440×900`) and mobile (`390×844`) viewports immediately.
- Fuse all three reference interaction mechanics naturally into Al-Muflihin's real content (Campus Panorama, 24-Hour Routine, 4 Pillars of TMI 6 Tahun, Prestasi, Warta & Agenda, PSB 6-field WhatsApp flow).
- Keep the media engine **photo-first** so real Sanity photography works 1-to-1 on 4G Android devices, while providing a documented optional hook for future drone/AI transition video clips.
- Make every interactive button on the standalone HTML feel alive (live 6-field PSB → WhatsApp drawer, Prestasi lightbox modal, Warta article reader drawer, floating WhatsApp quick-action menu, smooth-scroll jump controls, and route-preview feedback for the 7 secondary routes).

### Non-Goals (Stage 1)
- Modifying any existing Next.js route (`src/app/**`), `AGENTS.md`, or `docs/PRD_Pondok_Pesantren_Al_Muflihin.md` yet (deferred until the standalone preview is approved).
- Producing or bundling MP4 transition videos or transparent PNG cutout sheets (photo-first engine only, with video hook documented).
- Building full standalone HTML pages for `/profil`, `/pendidikan`, `/prestasi`, `/warta`, `/galeri`, `/psb`, or `/kontak` (only Beranda `/` + interactive drawers/modals + clean nav links/previews).
- Connecting Sanity CMS, backend APIs, authentication, or databases.

### Anti-Goals (Failure Conditions)
- **No AI Slop:** Zero neon gold/emerald gradients, zero glassmorphism soup in the light editorial half, zero heavy drop shadows (`shadow-md/lg/xl`), zero candy pastels from Blendy, zero banned fonts (`Inter`, `Roboto`, `Open Sans`, `Fraunces`, `Instrument Serif`), zero emojis, and **zero em-dashes (`—`)** in any rendered Indonesian UI string.
- **No Scroll Trap on Mobile:** Hurried parents on 390px smartphones must never feel stuck inside a 1000vh scroll tunnel; mobile keeps native touch scrolling (`syncTouch: false`), a compact scroll track, and a persistent 1-tap **"Lewati Tur ↓"** button.
- **No Exposed Image Edges or Misaligned Pins:** Cover-fit pan-clamping must work per image's natural aspect ratio, and pinned hotspot tags must clamp inside horizontal viewport bounds.
- **No Privacy Violations:** Zero 16-digit NIK fields or public applicant tables in the PSB drawer.
- **No Motion Sickness:** `prefers-reduced-motion: reduce` must disable autonomous entrances, damped scroll lag, blur reveals, and panel-wipe parallax cleanly.

---

## 3. Scoped Override of Current PRD Visual Locks

The current `PRD_Pondok_Pesantren_Al_Muflihin.md` and `AGENTS.md` enforce a flat light `#FAFAF9` surface, zero gradients, and zero text overlaid on photographs across the entire site. Per user approval (Approach A — Hybrid Editorial-Cinematic), this design introduces a **strictly scoped boundary**:

| Zone | Theme & Surface Rule | Allowed Visual Primitives |
| :--- | :--- | :--- |
| **Zone 1: Top Full-Bleed Opening & 24-Hour Campus Stage** | Cinematic Architectural Heritage (Deep Forest `#0E2920` / `#133A2C` backing + full-bleed campus photography) | Subtle edge-only top/bottom protective legibility scrim (`rgba(14, 41, 32, 0.56)` fading smoothly to transparent in the middle 48% so photography stays crisp), translucent architectural hotspot tags (`rgba(14, 41, 32, 0.72)` + `1px solid rgba(255,255,255,0.28)` + `backdrop-filter: blur(6px)`), blur-to-sharp headline transitions, and subtle closing hairline light trace (`#E8EFEA`). |
| **Zone 2: Lower Beranda & All Other 7 Routes** | **100% Locked Light Editorial** (`#FAFAF9` canvas, `#FFFFFF` surface, `#F3F4F2` subtle stone, `#E4E6E3` 1px hairlines, `#133A2C` Deep Forest accent) | Zero gradients, zero heavy drop shadows, zero text overlaid directly on content photos, consistent `8px` frame / `6px` button / `full` micro-badge radius scale, WCAG AA `>= 4.5:1` contrast. Only the closing PSB CTA band and footer use solid `#133A2C`. |

*Note (Builder Call):* When porting to Next.js in Stage 2, `AGENTS.md` and PRD Section 4 will be updated with this exact Zone 1 / Zone 2 boundary so automated anti-slop audits remain deterministic.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Verdict |
| :--- | :--- | :--- | :--- |
| **Approach A: Cinematic Full-Bleed Opening Stage + Crisp Light Editorial Lower Half** | Top sticky `100svh` scroll stage merges Hero + 24-hour Campus Walkthrough (Alpine Tower + Ember & Bun), then releases cleanly into Light Editorial lower half featuring Metrics, Blendy 4-Pillar Wipe Showcase, Prestasi, Warta/Agenda, and Deep Forest PSB Footer. Single navbar theme shift. | Immediate cinematic impact, zero double navbar flip, full Beranda scannability for parents, 1-tap escape hatch on mobile. | **Selected by user** |
| **Approach B: Light Editorial Split Hero First, Enclosed Cinema Stage Mid-Page** | Keeps current split light Hero & Metrics on screen 1; enters full-bleed cinema walkthrough mid-page as Section 3. | Fastest screen-1 editorial familiarity, but loses Alpine Tower's opening impact and forces navbar to flip Light → Transparent → Light twice. | Rejected |
| **Approach C: Full-Viewport Continuous Showcase** | Nearly the entire Beranda stays inside one `~850vh` full-viewport scroll stage; Prestasi, Warta, and Agenda live in drawers or subpages. | Closest 1-to-1 showcase match to Alpine Tower, but hides core parent trust content (Prestasi, Warta, Agenda) from normal Beranda scrolling. | Rejected |

---

## 5. Detailed Design Specification (Approach A)

### 5.1 Design Tokens & Typography
- **Fonts (Google Fonts CDN in standalone HTML preview; `next/font/google` in Next.js port, `font-display: swap`):**
  - `--font-serif`: `"Newsreader", Georgia, serif` (display H1/H2/H3, italic words with descenders `y g j p q` enforce `line-height: 1.15` and `padding-bottom: 4px`).
  - `--font-sans`: `"Plus Jakarta Sans", system-ui, sans-serif` (body `16px`, nav, buttons, forms, `font-variant-numeric: tabular-nums` on all metrics, clocks, dates, and fees).
  - `--font-arabic`: `"Amiri", serif` (strictly `dir="rtl"` and `lang="ar"`).
  - `--font-mono`: `"JetBrains Mono", monospace` (WIB timestamps, scene indices, dates, academic year tags).
- **Color Palette:**
  - Light Editorial tokens: `--canvas: #FAFAF9`, `--surface: #FFFFFF`, `--surface-subtle: #F3F4F2`, `--border: #E4E6E3`, `--border-strong: #CDD2CC`, `--ink: #111513`, `--ink-muted: #525A56`, `--ink-subtle: #5F6863`.
  - Brand tokens: `--brand: #133A2C`, `--brand-hover: #0D2A20`, `--brand-deep: #0B2119` (cinematic stage backing behind full-bleed photos), `--brand-soft: #EAF2EE`, `--brand-tint-warm: #EDEBE4` (subtle architectural stone accent for Blendy showcase pillar variation).
  - Status tokens: Open (`#EAF2EE` / `#133A2C`), Warn (`#F7F1DF` / `#7A5400`), Error (`#FBEAEA` / `#992B2B`).
- **Icons:** Inline crisp geometric stroke SVGs matching Phosphor `regular` weight (`1.5px` stroke, clean `24×24` viewBox) in the standalone HTML preview; `@phosphor-icons/react` (`weight="regular"`) in the Next.js port. Zero emojis.
- **Shape Scale:** Cards/media frames `8px`, buttons/inputs `6px`, micro status badges `9999px` (pill). Tactile `:active` button press `scale(0.98)` over `150ms`.

### 5.2 Asset Manifest & Path Resolution Strategy
Uses the 10 landscape photographs already in `public/images/temp/` (exact verified pixel dimensions):

| Scene / Slot | File | Native Size & Aspect Ratio | Role in Beranda |
| :--- | :--- | :--- | :--- |
| `SCENE-0` (Hero Opening) | `profil-01.jpg` | `1344×756` (`1.7778`) | Elevated misty morning panorama of the Al-Muflihin campus & tiered mosque roof |
| `SCENE-1` (Courtyard Arrival) | `hero-01.jpg` | `1152×864` (`1.3333`) | Sunlit main courtyard, timber veranda, and reflecting pool leading to the mosque |
| `SCENE-2` (`04.00 WIB` Masjid) | `story-01.jpg` | `1152×864` (`1.3333`) | Morning sunlight through lattice arches onto santri Hifdzul Qur'an halaqah |
| `SCENE-3` (`07.00 WIB` Kelas TMI) | `story-02.jpg` | `1152×864` (`1.3333`) | Santri studying actively in sunlit teak-windowed TMI classroom |
| `SCENE-4` (`14.00 WIB` Tur Asrama) | `story-03.jpg` | `1152×864` (`1.3333`) | Arched limestone & teak dormitory veranda with bookshelves, benches, and courtyard |
| `SCENE-5` (`16.00–21.00 WIB` Ekskul) | `story-04.jpg` | `1152×864` (`1.3333`) | Golden late-afternoon Pramuka & OSAM leadership discussion under timber pendopo |
| `PILLAR-1` (Tahfidz & Ibadah) | `prog-01.jpg` | `1344×756` (`1.7778`) | Blendy Showcase Slide 1 (Halaqah Qur'an in open pendopo) |
| `PILLAR-2` (Bahasa Arab & Inggris) | `prog-02.jpg` | `1152×864` (`1.3333`) | Blendy Showcase Slide 2 (Muhadhoroh public speaking hall) |
| `PILLAR-3` (Kurikulum TMI 6 Tahun) | `fasilitas-01.jpg` | `1152×864` (`1.3333`) | Blendy Showcase Slide 3 (Pesantren library & kitab turats reading room) |
| `PILLAR-4` (Kepemimpinan & Ekskul) | `fasilitas-02.jpg` | `1152×864` (`1.3333`) | Blendy Showcase Slide 4 (Sports court & multipurpose pendopo hall) |

*Path Resolution Call (Standalone HTML):* Because `public/preview/beranda-cinematic.html` may be opened either via Next.js (`http://localhost:3000/preview/beranda-cinematic.html`) or directly via Finder (`file:///.../public/preview/beranda-cinematic.html`), all image paths resolve dynamically from `../images/temp/<filename>` (which works identically under both `file://` and Next.js `/preview/`!).

### 5.3 Section-by-Section Choreography

#### A. Top Announcement Bar (`36px`, non-sticky) + Adaptive Single-Line Sticky Navbar (`height: 72px`)
- **Announcement Bar (Sanity `pengumuman` parity):** Compact `36px` solid Deep Forest (`#133A2C`) bar with white text (`Pendaftaran Santri Baru (PSB) Tahun Ajaran 2027/2028 Gelombang 2 telah dibuka hingga 14 Maret 2027.` + inline action `Lihat Info PSB` that opens the PSB Drawer), positioned flush above the Hero like Alpine Tower's top utility strip. It scrolls off naturally so the sticky `72px` navbar locks flush to `top: 0` during the campus walkthrough without shrinking viewport height or adding elements to the Hero's 4-text-element cap.
- **Sticky Navbar Structure:** Brand crest (`AM` monogram + `Al-Muflihin · Cirebon`), 6 single-line links (`Profil`, `Pendidikan`, `Prestasi`, `Warta`, `Galeri`, `Kontak`), and 1 primary CTA button (`Daftar PSB` — opens live 6-field PSB Drawer). Below `1024px`: clean slide-down mobile drawer with Escape-key dismissal.
- **Theme Transition:** Positioned over the top of Zone 1 (`position: fixed` switching cleanly after the `36px` bar scrolls past, or `position: sticky; top: 0; margin-bottom: -72px` so Zone 1 remains full-bleed edge-to-edge behind it!). Transparent with white ink + subtle bottom hairline `rgba(255,255,255,0.16)` while inside Zone 1; smoothly transitions (`250ms`) to solid `#FFFFFF` with `#111513` ink, `#133A2C` solid `Daftar PSB` button, and `1px solid #E4E6E3` border once scroll enters Zone 2.

#### B. Zone 1 — Full-Bleed Scroll-Scrubbed Opening & 24-Hour Campus Walkthrough (`Alpine Tower` + `Ember & Bun`)
- **Scroll Container:** `#campus-flight` (`height: 580vh` on desktop `> 820px`; compact `380vh` on mobile `<= 820px`). Inner `#flight-stage` is `position: sticky; top: 0; height: 100svh; overflow: hidden; background: #0B2119`.
- **Scroll Engine & Exact Math (Inlined from Reference Prototypes):**
  - Desktop (`> 820px`, non-reduced-motion): Lenis (`https://unpkg.com/lenis@1.1.13/dist/lenis.min.js`, `duration: 1.25`, `easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t))`, `smoothWheel: true`, `syncTouch: false`, driven explicitly by `lenis.raf(now)` inside our single `requestAnimationFrame` loop).
  - Timeline `t` (`0.0` to `10.0`) tracks sticky progress `clamp((scrollY - sectionTop) / ((sectionHeight - viewportHeight) * 0.96) * 10, 0, 10)` (4% settle cushion at the end, matching Alpine Tower) with damped lerp `cur += (target - cur) * 0.085` (snapping when `|target - cur| < 0.0005`).
  - Keyframe interpolation easing (from Alpine Tower): `easeInOutQuad(x) = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2`.
  - Mobile (`<= 820px`): 100% native touch scrolling (zero Lenis instance), faster damped follow (`0.14`) so touch momentum stays crisp and immediate.
  - Under `prefers-reduced-motion: reduce`: Zone 1 **collapses out of the `580vh`/`380vh` sticky scroll tunnel** into a clean static vertical editorial stack (Hero panel + 4 stacked chapter cards pairing each static photograph with its title, WIB time, description, and inline facility tags below the photo, and solid light navbar from the top — matching PRD Section 5.2 and existing `CampusWalkthroughStory.tsx`).
- **Per-Scene Cover-Fit & Pan-Clamping Engine:**
  - Each scene `k` (`0..5`) stores its natural aspect ratio `ar` and keyframe list `[t, opacity, scale, panX, panY]`.
  - Cover size computes `iw, ih` per scene (`W/H > ar ? [W, W/ar] : [H*ar, H]`) and clamps `|panX| <= (iw*sc - W)/(2*W)` and `|panY| <= (ih*sc - H)/(2*H)` so no frame edge ever shows at any screen ratio.
- **Exact `0.0 → 10.0` Narrative Timeline:**
  - **`0.00 – 1.40` (Opening Hero · `SCENE-0` `profil-01.jpg`):**
    - Staggered load entrance (`cubic-bezier(0.2, 0.8, 0.2, 1)`, `850ms`, blur `10px → 0` on headline): Arabic greeting (`أَهْلًا وَسَهْلًا بِكُمْ فِي مَعْهَدِ الْمُفْلِحِينَ الْإِسْلَامِي`), H1 `Generasi Shalih, Cerdas & Berprestasi` (`<= 2` lines), concise 18-word subtext, Primary CTA `Daftar PSB` (opens PSB Drawer) + Secondary CTA `Mulai Tur Kampus` (smooth-scrolls to `t = 2.60`, Masjid `04.00 WIB`).
    - Hero copy fades/drifts out (`t = 1.05 → 1.55`) as the camera zooms slowly into the central mosque roof (`scale 1.0 → 1.26`).
  - **`1.40 – 2.55` (Gerbang & Halaman Kampus · `SCENE-1` `hero-01.jpg`):**
    - Camera settles into the sunlit courtyard (`scale 1.18 → 1.05 → 1.16`).
    - Pinned hotspots (`t = 1.75 → 2.35`): `SERAMBI KAMPUS` at `(0.26, 0.44)` and `PENDOPO MASJID` at `(0.68, 0.36)`.
  - **`2.55 – 4.20` (Babak 01 · `04.00 WIB` Masjid & Pembinaan Ibadah · `SCENE-2` `story-01.jpg`):**
    - Camera eases across the sunlit prayer hall (`scale 1.14 → 1.03 → 1.10`).
    - Pinned hotspots (`t = 2.90 → 3.95`): `HALAQAH HIFDZUL QUR'AN` at `(0.69, 0.65)` and `ARSITEKTUR MASJID PONDOK` at `(0.76, 0.32)`.
  - **`4.20 – 5.85` (Babak 02 · `07.00 WIB` Ruang Kelas & Manhaj TMI · `SCENE-3` `story-02.jpg`):**
    - Camera glides subtly across the classroom (`scale 1.14 → 1.04 → 1.10`).
    - Pinned hotspots (`t = 4.55 → 5.60`): `KELAS TERPADU SMP & MA` at `(0.62, 0.54)` and `BAHASA ARAB & INGGRIS AKTIF` at `(0.26, 0.32)`.
  - **`5.85 – 7.50` (Babak 03 · `14.00 WIB` Tur Asrama & Fasilitas · `SCENE-4` `story-03.jpg`):**
    - Camera glides down the limestone veranda (`scale 1.15 → 1.04 → 1.12`).
    - Pinned hotspots (`t = 6.20 → 7.25`): `KAMAR ASRAMA TERTIB` at `(0.18, 0.50)`, `RUANG BELAJAR & MUSYRIF 24 JAM` at `(0.38, 0.72)`, and `TAMAN LINGKUNGAN ASRI` at `(0.84, 0.44)`.
  - **`7.50 – 9.05` (Babak 04 · `16.00 · 21.00 WIB` Ekskul & Kepemimpinan · `SCENE-5` `story-04.jpg`):**
    - Camera gently frames the Pramuka/OSAM circle (`scale 1.14 → 1.04 → 1.10`).
    - Pinned hotspots (`t = 7.85 → 8.80`): `KEPEMIMPINAN OSAM & PRAMUKA` at `(0.40, 0.54)` and `MUHADHOROH TIGA BAHASA` at `(0.73, 0.54)`.
  - **`9.05 – 10.00` (Closing Transition Hold · Deep Forest Architectural Veil over `SCENE-0`):**
    - Soft crossfade back to the misty campus panorama with a Deep Forest architectural veil, vertical hairline light trace rising along the right accent line, closing headline *"Pendidikan 24 Jam untuk Masa Depan Ananda"*, quick CTAs (`Daftar PSB 2027/2028` + `Lanjut ke Ringkasan ↓`), then scroll releases seamlessly into Zone 2.
- **Persistent Stage HUD (Alpine Tower + Ember & Bun Controls):**
  - **Right Vertical Chapter Rail:** Vertical hairline with active indicator dot, rolling chapter label (`KAMPUS → 01 MASJID → 02 KELAS TMI → 03 ASRAMA → 04 EKSKUL → SELESAI`), and contextual key figure (e.g., `24 JAM · MUSYRIF`, `6 TAHUN · TMI`). Clicking any chapter dot on the rail smooth-scrolls directly to that chapter!
  - **Bottom-Left Rolling Clock & Chapter Card:** Rolling slot for WIB time (`04.00 WIB` → `07.00 WIB` → `14.00 WIB` → `16.00 · 21.00 WIB`), chapter title, and concise 1-sentence parent-friendly summary (hidden on hero `t < 1.5` and finale `t > 9.1` so text never crowds).
  - **Bottom-Center Scrubbed Daily Timeline (`04:00 · 07:00 · 14:00 · 21:00`) + Progress Dashes:** Moving scrub indicator showing live phase (`SUBUH & TAHFIDZ`, `AKADEMIK TMI`, `ASRAMA & FASILITAS`, `EKSKUL & MUHADHOROH`).
  - **Interactive Jump Controls & Escape Hatch:** Left/Right `Previous / Next` chapter arrows (Ember & Bun style — smooth-scroll to previous/next chapter beat) + compact **"Lewati Tur ↓"** button at bottom-right so any parent can skip straight to the Light Editorial metrics & sections in 1 tap.
- **Optional Future Video Hook (Photo-First Contract, Zero Stage 1 Bloat):**
  - Inside `beranda-cinematic.html`: mount a dormant `<canvas id="flight-video" aria-hidden="true">` layer inside `#flight-stage` and expose a lightweight registration hook `window.AL_MUFLIHIN_FLIGHT.attachTransitionClips(clipManifest)` (~25 lines, **zero external `mp4box.js` CDN load** in Stage 1 so 4G page weight stays lean). Default runtime keeps `clipManifest = []`, rendering pure GPU-composited `<img>` layers.
  - Inside `AL_MUFLIHIN_BERANDA_CINEMATIC_PROMPT.md`: document the complete optional **WebCodecs + `mp4box@0.5.2` OffscreenCanvas Worker + ImageBitmap LRU cache** architecture (matching Alpine Tower's exact demux/decode/back-pressure pattern) as an opt-in appendix for when real drone/AI transition MP4 clips are produced later.

#### C. Zone 2 — Crisp Light Editorial Lower Half (`#FAFAF9`, Zero Gradients, Zero Heavy Shadows)
1. **Inline Typographic Metrics Band (`bg-surface`, `border-b border-border`):**
   - 4 tabular metrics (`2003` Sistem TMI Sejak · `648` Santri Aktif · `1.485` Alumni Tersebar · `68` Dewan Asatidz) separated by `1px` hairlines, with smooth eased count-up on viewport entry (instant under reduced motion).
2. **Blendy + Ember & Bun Interactive Showcase — "Pilar Pendidikan TMI 6 Tahun":**
   - Section header (vertical stack: mono label `Kurikulum Terpadu`, serif H2 `Pilar Pendidikan TMI 6 Tahun`, short subtext).
   - **Interactive Framed Stage (`rounded-[8px]`, `border border-border`, `overflow-hidden`):**
     - 4 clickable pillar tabs across the top bar (`01 Tahfidz & Ibadah`, `02 Bahasa Aktif`, `03 Kurikulum TMI`, `04 Kepemimpinan & OSAM`) with a **gliding active underline** (`600ms`, `cubic-bezier(0.65, 0, 0.35, 1)` on `transform` & `width`).
     - Each slide uses a calm, 100% light architectural surface tint — **zero dark-mode flip inside Zone 2**, zero candy pastels, zero gradients, maintaining single-theme high-contrast `#111513` ink + `#133A2C` accent chrome across all 4 slides:
       - Slide 1 (`Tahfidz & Ibadah`): `#FFFFFF` (Pure Surface)
       - Slide 2 (`Bahasa Aktif`): `#EAF2EE` (Deep Forest Soft Tint)
       - Slide 3 (`Kurikulum TMI 6 Tahun`): `#F3F4F2` (Architectural Stone)
       - Slide 4 (`Kepemimpinan & OSAM`): `#EDEBE4` (`--brand-tint-warm`, Warm Parchment Stone)
     - **Transition Engine (Exact Blendy `970ms` Measured Curve):**
       - Duration `DUR = 970ms`, incoming parallax delay `IN_DELAY = 0.50`, incoming duration `IN_DUR = 0.42`, incoming easing `easeOutQuad(k) = 1 - (1 - k) * (1 - k)`.
       - Outgoing slide coverage `c = cover(t)` interpolates via smoothstep (`k*k*(3 - 2*k)`) across Blendy's exact 16-point measured table:
         `[[0,0],[0.031,0.006],[0.134,0.012],[0.206,0.023],[0.278,0.047],[0.34,0.07],[0.412,0.105],[0.485,0.158],[0.546,0.246],[0.583,0.55],[0.62,0.825],[0.69,0.9],[0.79,0.94],[0.85,0.956],[0.93,0.975],[1,1]]`
       - Clips outgoing slide `inset(0 ${c*100}% 0 0)` (forward) or `inset(0 0 0 ${c*100}%)` (backward), while outgoing layers drift `-dir * c * 0.14 * stageWidth` and incoming layers arrive from `dir * (1 - k) * factor * stageWidth` with **multi-depth horizontal parallax**:
         - Layer 1 (Subtle giant serif/Arabic background watermark word): factor `0.38`
         - Layer 2 (Framed documentary photograph `prog-01`, `prog-02`, `fasilitas-01`, `fasilitas-02`): factor `0.18`
         - Layer 3 (Narrative copy + **Ember & Bun animated horizontal leader-line callouts** whose hairline stems grow from `20% → 100%` width via `easeOutCubic(t) = 1 - Math.pow(1 - t, 3)` pointing to 3 structured pillar highlights): factor `0.52`
     - **Controls:** Corner Prev/Next arrow buttons, `ArrowLeft` / `ArrowRight` keyboard navigation when focused/visible, touch horizontal swipe (`> 45px`), gentle 6-second autoplay (pauses `10s` after any user interaction, disabled under `prefers-reduced-motion` when tab-swapping instantaneously).
     - CTA link below stage: `Lihat Kurikulum TMI` (triggers route preview toast/info or links to `/pendidikan`).
3. **Editorial Prestasi Terbaru (`bg-canvas`, 3-column grid):**
   - Exact 3 seed achievements from `prestasi.mock.ts` (Taekwondo Nasional 3 Emas, MTQ ke-51 Kab. Cirebon, Inovasi Kitab Kuning Prov. Jabar).
   - Stationary outer cards (`rounded-[8px]`, `border-border`), smooth inner photo hover zoom (`scale(1.03)`), and clicking any card opens a **Detail Prestasi Lightbox Modal** showing enlarged photo, level badge, recipient, event, location, date, and full summary (with Escape & backdrop close + focus restoration).
4. **Split Warta Terbaru (7 cols) & Agenda Terdekat (5 cols) (`bg-surface`):**
   - Drawing `1px` animated hairline divider rules under subheadings (`Warta Terbaru` and `Agenda Terdekat`).
   - Top 3 Warta cards from `warta.mock.ts` — clicking any article opens a clean **Warta Reader Slide-Over Drawer** displaying the full seeded article paragraphs, blockquotes, metadata, and a working **"Bagikan ke WhatsApp"** button.
   - Top 3 Upcoming Agenda cards auto-filtered in `Asia/Jakarta` (WIB) timezone with crisp date blocks (`14 Mar`, `17 Mar`, `18 Mei`) and location metadata.
5. **Architectural Deep Forest `#133A2C` PSB Conversion Band + Official Footer:**
   - Solid `#133A2C` surface with white ink, Gelombang 2 (`16 Des · 14 Mar`, `Rp 250.000`) status copy, primary button `Mulai Pendaftaran PSB` (opens PSB Drawer), followed by the full Al-Muflihin footer (address in Gebang Ilir Cirebon, Sekretariat PSB `+62 821-2027-5420`, 6 nav links, 5 social channels).

#### D. Interactive Modals, Drawers & Floating WhatsApp Action Button
1. **Live 6-Field PSB Registration Drawer (accessible from Navbar `Daftar PSB`, Hero `Daftar PSB`, Finale CTA, Footer CTA, and Floating WA menu):**
   - Implements the exact 6 fields from `psbSchema.ts` (**zero NIK**):
     1. `Nama Lengkap Calon Santri` (3–80 chars)
     2. `Jenis Kelamin` (`Putra` / `Putri` segmented radio)
     3. `Jenjang Pendidikan Tujuan` (`SMP / Kelas 1 TMI (Lulusan SD/MI)` / `MA / Kelas 4 TMI (Lulusan SMP/MTs)`)
     4. `Asal Sekolah` (3–100 chars)
     5. `Kota / Kabupaten Asal` (2–60 chars)
     6. `Nama Orang Tua / Wali` (3–80 chars)
   - Labels always above inputs (`gap-2`), inline validation errors rendered directly below invalid fields, calm privacy reassurance note below form.
   - On valid submit: builds exact `encodeURIComponent`-encoded `https://wa.me/6282120275420?text=...` link (opening in new tab with `noopener,noreferrer`) AND reveals an inline confirmation state with **"Salin Format Pendaftaran"** clipboard copy button + copied confirmation.
2. **Floating WhatsApp Panitia PSB Button (Bottom-Right, inspired by Ember & Bun `#chat`):**
   - Fixed `56px` desktop / `50px` mobile circle (`#133A2C` with crisp white border/ring so it reads cleanly over both photographic Zone 1 and light Zone 2).
   - Clicking toggles a compact, crisp architectural quick-action popover (`250ms` open / `150ms` close):
     - *Formulir Pendaftaran PSB (6 Kolom)* → opens PSB Drawer
     - *Chat Langsung Panitia PSB* → opens `wa.me/6282120275420`
     - *Lihat Jadwal Gelombang 2* → opens Gelombang summary inside PSB Drawer
3. **Secondary Route Navigation Preview:**
   - Nav/CTA links to the other 7 routes (`/profil`, `/pendidikan`, `/prestasi`, `/warta`, `/galeri`, `/psb`, `/kontak`) either smoothly scroll to the corresponding Beranda preview section (for `/pendidikan`, `/prestasi`, `/warta`), open the PSB Drawer (`/psb`), or display a non-intrusive bottom-left editorial status toast explaining the route destination in the full Next.js app (so no click feels dead or broken in the standalone HTML).

### 5.4 Responsive & Accessibility Spec
- **Desktop (`1440×900`) & Ultrawide:** Full HUD layout (right rail, bottom-left rolling clock, bottom-center scrubbed timeline, left/right jump arrows, pinned hotspot tags with viewport clamping).
- **Mobile (`390×844`):**
  - Zero horizontal overflow (`overflow-x: clip`).
  - Native touch scrolling (`syncTouch: false`); compact `380vh` flight track; right chapter rail condenses into a minimal top-right scene indicator pill; pinned hotspots keep compact padding (`9px` font, `24px` stem) clamped strictly inside `[16px, W - 16px]`; hero CTA + `"Lewati Tur ↓"` remain comfortably reachable and tappable (`>= 44px` tap targets).
  - Blendy 4-Pillar showcase stacks vertically on mobile (`tabs` horizontal scroll row → framed photo → narrative + leader-line highlights → compact prev/next bar) while keeping the `clip-path` panel wipe and touch swipe smooth.
- **Accessibility (WCAG AA):**
  - Full keyboard operability (`Tab`, `Enter`, `Space`, `Escape`, `ArrowLeft`/`ArrowRight`), visible `:focus-visible` outlines, `aria-live="polite"` on pillar switcher and toast announcements, `role="dialog"` + `aria-modal="true"` on drawers/lightboxes, and `>= 4.5:1` contrast across all text, scrims, form labels, and error states.
  - Under `prefers-reduced-motion: reduce`: disables Lenis, scroll lerp, blur animations, autoplay, and panel-wipe parallax; collapses Zone 1 into a clean static vertical stack (Hero + 4 static chapter cards with inline tags below photos, solid light navbar from the top) and renders immediate tab swaps in Zone 2.

---

## 6. Decisions Made vs. Left to the Builder

### Decided by the User
- **Deliverable sequence:** Create full master build prompt + standalone interactive HTML preview first using existing Al-Muflihin photos; port into Next.js only after preview approval.
- **Visual architecture (Approach A):** Hybrid Editorial-Cinematic — full-bleed Hero + 24-hour scroll stage on top (scoped scrim & pinned architectural tag override), releasing cleanly into the locked Light Editorial lower half.
- **Media strategy:** Photo-first cinematic engine using existing 11 campus photos + Sanity-ready real photography later, with optional video-upgrade hook.
- **Scope & interaction fidelity:** Deep Beranda (`/`) focus tuned for 4G mobile parents, with working interactive modals/drawers (6-field PSB → WhatsApp drawer, Prestasi lightbox, Warta reader drawer, floating WhatsApp quick-menu) and graceful navigation previews.

### Calls Made in This Design (Correct if Needed)
- **File paths:** Master prompt at `docs/prompts/AL_MUFLIHIN_BERANDA_CINEMATIC_PROMPT.md` and standalone interactive HTML at `public/preview/beranda-cinematic.html` (so `../images/temp/*.jpg` works both via `file://` and via `http://localhost:3000/preview/beranda-cinematic.html`).
- **Dual-purpose Master Prompt:** Parts 1–8 are a complete zero-context standalone build spec (inlining all copy, tokens, and exact reference easing/wipe tables), while Part 9 is a repo-aware Stage 2 Next.js + `motion/react` + Sanity CMS porting blueprint.
- **Opening shot order:** Uses `profil-01.jpg` (`16:9` elevated campus panorama) as the establishing hero shot before dropping into `hero-01.jpg` (courtyard) and `story-01..04.jpg`, mirroring Alpine Tower's wide-exterior-to-interior camera logic.
- **AnnouncementBar parity:** Preserves the existing Sanity `pengumuman` PSB Gelombang 2 banner as a slim `36px` non-sticky Deep Forest top utility bar above the `72px` sticky navbar (matching Alpine Tower's top strip without cluttering the Hero).
- **Pillar surface tints (strict Zone 2 Light Lock):** Replaces Blendy's pastel fruit colors with 4 calm, light Al-Muflihin surfaces (`#FFFFFF`, `#EAF2EE`, `#F3F4F2`, and `#EDEBE4`) so there is zero mid-scroll dark-mode switch inside Zone 2 and WCAG AA contrast stays locked across the `970ms` wipe.
- **Zero-bloat video hook in Stage 1 HTML:** Ships a lightweight `<canvas>` mount + `attachTransitionClips()` registration hook with zero `mp4box.js` CDN load in Stage 1, while documenting the full WebCodecs + `mp4box` worker architecture in the Master Prompt's optional video appendix.
- **Reduced-motion collapse:** Under `prefers-reduced-motion: reduce`, Zone 1 collapses into a clean static vertical stack matching PRD Section 5.2 and existing `CampusWalkthroughStory.tsx`.
- **Mobile escape hatch:** Adds a compact `"Lewati Tur ↓"` control on the sticky stage so 4G mobile parents can bypass the scroll choreography in 1 tap.
- **Master Prompt format:** Written in Markdown (`.md`) rather than `.rtf` so it is clean, version-controllable in Git, and directly readable by any coding agent or human.

### Left to the Builder
- Exact CSS class naming, micro-spacing adjustments (`±4px`), and internal JavaScript helper structure inside `public/preview/beranda-cinematic.html`.
- Exact calibration polish of `(u, v)` hotspot percentages during live browser testing on `1440×900` and `390×844` viewports.
- Exact SVG path geometry for Phosphor-style UI icons in the standalone HTML preview.
