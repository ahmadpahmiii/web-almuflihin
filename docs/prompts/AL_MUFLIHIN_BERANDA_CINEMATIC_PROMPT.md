# Pondok Pesantren Al-Muflihin: Beranda Hybrid Editorial-Cinematic Build Prompt

> **How to use this prompt:**
> - **Parts 1 to 8** form a **zero-context standalone build specification**. Paste them into any coding agent or engineering workflow to recreate the complete, self-contained interactive Beranda preview (`public/preview/beranda-cinematic.html`) verbatim using plain HTML5, CSS Custom Properties, Vanilla ES6 JavaScript, and Lenis (desktop-only).
> - **Part 9** is the **Stage 2 Next.js App Router + `motion/react` + Sanity CMS Porting Blueprint**, mapping every mechanic onto the production repository (`src/app/(site)/*`, `src/features/*`, `src/data/mock/*`) with exact `AGENTS.md` and PRD Section 4 amendments.
> - **Appendix A** documents the optional **WebCodecs + `mp4box@0.5.2` Transition Video Upgrade** for plugging real drone or AI transition MP4 clips into the same scroll timeline later without changing UI code.

---

## Product Read & Creative Synthesis

Build a dignified, 4G-fast **Hybrid Editorial-Cinematic** landing page (Beranda `/`) for **Pondok Pesantren Al-Muflihin** (`مَعْهَدُ الْمُفْلِحِينَ الْإِسْلَامِي`), Gebang Ilir, Cirebon, Jawa Barat. The primary audience is Indonesian parents (*calon wali santri*) browsing on mid-range 4G Android smartphones and desktop browsers.

The page merges three signature interaction systems into one cohesive pesantren identity:
1. **Alpine Tower Ride mechanics (Zone 1 Opening & 24-Hour Campus Flight):** Full-viewport sticky scroll-scrubbed architectural tour over a 10-second virtual timeline (`t = 0.0` to `10.0`) with damped scroll lag, blur-to-sharp headline entrance, per-scene cover-fit pan-clamping, clickable right vertical chapter rail, rolling WIB clock/chapter counter, scrubbed `04:00` to `21:00` daily timeline, coordinate-pinned hotspot tags `(u, v)` with growing vertical stems, and a closing Deep Forest veil with vertical hairline light trace.
2. **Ember & Bun mechanics (Global Pacing, Controls & Anatomy Callouts):** Desktop-only Lenis smooth scroll (`syncTouch: false` so mobile stays 100% native), clickable `Previous / Next` chapter jump arrows that smooth-scroll between story milestones, bottom progress dashes, animated horizontal leader-line callouts growing `20% -> 100%`, and a persistent floating **WhatsApp Panitia PSB** quick-action button.
3. **Blendy mechanics (Zone 2 Interactive 4-Pillar TMI Showcase):** Zero-scroll interactive switcher with 4 top tabs + gliding active underline (`600ms`), exact `970ms` measured `clip-path` panel wipe (`cover(t)` slow-start, brisk rush, soft settle), multi-depth horizontal parallax across 3 layers (subtle backdrop typography, framed documentary photography, narrative + leader-line highlights), corner Prev/Next arrow buttons, keyboard arrows, touch swipe (`> 45px`), and gentle autoplay pausing `10s` after any user interaction.

### Non-Negotiable Anti-Slop & Copy Locks
- **ZERO em-dashes (`—`)** in any rendered Indonesian UI string (headlines, eyebrows, tags, body copy, quotes, buttons, form labels, placeholders, alt text). Use commas, colons, periods, or middots (`·`) instead.
- **ZERO emojis** anywhere in code, markup, UI strings, or alt attributes. Use crisp `1.5px`-stroke Phosphor-style inline geometric SVGs.
- **Strict Zone Boundary:**
  - **Zone 1 (`#campus-flight` top full-bleed stage ONLY):** Allows subtle top/bottom edge-only protective legibility scrims (`rgba(11, 33, 25, 0.58)` fading to transparent across the middle 48% so photography stays crisp), translucent architectural hotspot tags (`rgba(11, 33, 25, 0.76)` + `1px solid rgba(255,255,255,0.28)` + `backdrop-filter: blur(6px)`), and a closing `2px` architectural hairline trace.
  - **Zone 2 (All sections below Zone 1):** **100% locked Light Editorial** (`#FAFAF9` canvas, `#FFFFFF` surface, `#F3F4F2` stone, `#EAF2EE` soft forest tint, `#EDEBE4` warm stone tint, `1px solid #E4E6E3` hairlines). **Zero gradients, zero heavy drop shadows (`shadow-md/lg/xl`), zero text overlaid on content photos, zero mid-scroll dark mode flips.** Only the closing PSB conversion band and Footer use solid Deep Forest `#133A2C` with white ink.
- **Zero NIK / Zero Privacy Liability:** The live PSB Registration Drawer collects strictly 6 fields (never 16-digit NIK) and opens an `encodeURIComponent`-encoded `https://wa.me/6282120275420?text=...` link with a `"Salin Format Pendaftaran"` clipboard copy fallback.

---

## Part 1: Head, Fonts & Typography Rules

```html
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pondok Pesantren Al-Muflihin Cirebon | Beranda Interaktif</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
```

| Family | Token | Use | Exact Rules |
| :--- | :--- | :--- | :--- |
| **Newsreader** | `--font-serif` | Brand wordmark, Hero H1, Section H2, Card H3, Pillar backdrop word | Display H1 `clamp(2.25rem, 4.8vw, 4rem)`, `letter-spacing: -0.025em`, `line-height: 1.12`. Any italic word with descenders (`y g j p q`) enforces `line-height: 1.15` and `padding-bottom: 4px`. |
| **Plus Jakarta Sans** | `--font-sans` | Body (`16px`, `line-height: 1.65`), navigation, buttons, forms, metrics | `font-variant-numeric: tabular-nums` on all metrics, dates, WIB timestamps, and fees. Body max line measure `65ch`. |
| **Amiri** | `--font-arabic` | Arabic welcome greeting & institution Arabic name | Strictly `dir="rtl"` and `lang="ar"`. |
| **JetBrains Mono** | `--font-mono` | WIB clock (`04.00 WIB`), scene indices (`01 / 04`), academic year, dates, hotspot labels | Uppercase labels use `letter-spacing: 0.12em` to `0.18em`. |

**Banned Fonts:** `Inter`, `Roboto`, `Open Sans`, `Fraunces`, `Instrument Serif`.

---

## Part 2: Color Tokens & Shape Scale

```css
:root {
  /* Light Editorial Surfaces (Zone 2 Locked) */
  --canvas: #FAFAF9;
  --surface: #FFFFFF;
  --surface-subtle: #F3F4F2;
  --border: #E4E6E3;
  --border-strong: #CDD2CC;

  /* Ink */
  --ink: #111513;
  --ink-muted: #525A56;
  --ink-subtle: #5F6863;

  /* Brand Accent (Deep Pesantren Forest) */
  --brand: #133A2C;
  --brand-hover: #0D2A20;
  --brand-deep: #0B2119;
  --brand-soft: #EAF2EE;
  --brand-tint-warm: #EDEBE4;

  /* Semantic Status Tints */
  --status-open-bg: #EAF2EE;
  --status-open-fg: #133A2C;
  --status-warn-bg: #F7F1DF;
  --status-warn-fg: #7A5400;
  --status-error-bg: #FBEAEA;
  --status-error-fg: #992B2B;

  /* Shape Scale */
  --radius-frame: 8px;
  --radius-control: 6px;
  --radius-pill: 9999px;

  /* Motion Timing Tokens */
  --ease-editorial: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-cine: cubic-bezier(0.2, 0.8, 0.2, 1);
  --dur-open: 250ms;
  --dur-close: 150ms;
  --dur-sym: 250ms;
}
```

- **Buttons & Inputs:** `border-radius: 6px`; `:active` applies `transform: scale(0.98)` over `150ms`.
- **Cards & Media Frames:** `border-radius: 8px`, `border: 1px solid var(--border)`.
- **Micro Status Badges Only:** `border-radius: 9999px`, `padding: 2px 10px`, `font-size: 12px`.
- **Browser Chrome Polish:** `::selection` uses `background: #EAF2EE; color: #133A2C;`; inputs use `caret-color: #133A2C;`; visible keyboard focus ring `:focus-visible { outline: 2px solid #133A2C; outline-offset: 2px; }` (white ring on dark Zone 1/Footer surfaces).

---

## Part 3: Photo Asset Manifest & Path Rule

All imagery uses relative path `../images/temp/<filename>` from `public/preview/beranda-cinematic.html` so it resolves cleanly both when opened directly via `file://` in Finder/Chrome and when served via Next.js at `/preview/beranda-cinematic.html`.

| Slot ID | File | Native Pixels | Aspect Ratio (`ar`) | Role |
| :--- | :--- | :--- | :--- | :--- |
| `SCENE-0` | `../images/temp/profil-01.jpg` | `1344 × 756` | `1.7778` (`16:9`) | Zone 1 Hero Opening Panorama & Closing Hold (elevated misty campus + tiered mosque roof) |
| `SCENE-1` | `../images/temp/hero-01.jpg` | `1152 × 864` | `1.3333` (`4:3`) | Zone 1 Courtyard Arrival (sunlit timber veranda & reflecting pool) |
| `SCENE-2` | `../images/temp/story-01.jpg` | `1152 × 864` | `1.3333` (`4:3`) | Zone 1 Babak 01 · `04.00 WIB` Masjid & Pembinaan Ibadah |
| `SCENE-3` | `../images/temp/story-02.jpg` | `1152 × 864` | `1.3333` (`4:3`) | Zone 1 Babak 02 · `07.00 WIB` Ruang Kelas & Manhaj TMI |
| `SCENE-4` | `../images/temp/story-03.jpg` | `1152 × 864` | `1.3333` (`4:3`) | Zone 1 Babak 03 · `14.00 WIB` Tur Asrama & Fasilitas Pondok |
| `SCENE-5` | `../images/temp/story-04.jpg` | `1152 × 864` | `1.3333` (`4:3`) | Zone 1 Babak 04 · `16.00 · 21.00 WIB` Ekskul & Kepemimpinan |
| `PILLAR-1` | `../images/temp/prog-01.jpg` | `1344 × 756` | `1.7778` (`16:9`) | Zone 2 Blendy Slide 1 (Hifdzul Qur'an & Pembinaan Ibadah) |
| `PILLAR-2` | `../images/temp/prog-02.jpg` | `1152 × 864` | `1.3333` (`4:3`) | Zone 2 Blendy Slide 2 (Bahasa Arab & Inggris Aktif) |
| `PILLAR-3` | `../images/temp/fasilitas-01.jpg` | `1152 × 864` | `1.3333` (`4:3`) | Zone 2 Blendy Slide 3 (Kurikulum TMI 6 Tahun Terpadu) |
| `PILLAR-4` | `../images/temp/fasilitas-02.jpg` | `1152 × 864` | `1.3333` (`4:3`) | Zone 2 Blendy Slide 4 (Kaderisasi Kepemimpinan & Ekskul) |

Secondary card slots reuse these same verified local images (`PRESTASI-01`: `fasilitas-02.jpg`, `PRESTASI-02`: `story-01.jpg`, `PRESTASI-03`: `fasilitas-01.jpg`, `WARTA-01`: `profil-01.jpg`, `WARTA-02`: `story-02.jpg`, `WARTA-03`: `fasilitas-02.jpg`) with zero external image dependencies.

---

## Part 4: DOM Hierarchy & Chrome Behavior

Render top-to-bottom in this exact semantic order:

1. **Skip Link (`<a class="skip-link" href="#ringkasan-angka">Lewati ke konten utama</a>`)** for keyboard accessibility.
2. **Announcement Bar (`#announcement-bar`, non-sticky, `min-height: 36px`):**
   - Solid `--brand` (`#133A2C`), white text `12.5px`, centered single-row flex (`gap: 12px`, `padding: 8px 20px`).
   - Message: `Pendaftaran Santri Baru (PSB) Tahun Ajaran 2027/2028 Gelombang 2 telah dibuka hingga 14 Maret 2027.`
   - Inline underlined button `Lihat Info PSB` opens the live 6-Field PSB Drawer.
3. **Adaptive Sticky Navbar (`#site-nav`, `position: sticky; top: 0; height: 72px; z-index: 40; margin-bottom: -72px`):**
   - Negative bottom margin lets Zone 1's `100svh` full-bleed photography sit seamlessly behind the navbar without pushing the hero down.
   - **Left:** Brand button/link with `36×36px` monogram badge `AM` + `Al-Muflihin` (`Newsreader 600 18px`) + `Cirebon` (`11px`).
   - **Center (Desktop `>= 1024px`):** 6 single-line links (`Profil`, `Pendidikan`, `Prestasi`, `Warta`, `Galeri`, `Kontak`), `white-space: nowrap`.
   - **Right (Desktop `>= 1024px`):** 1 solid `Daftar PSB` button (`height: 38px`, `padding: 0 16px`, opens PSB Drawer).
   - **Mobile (`< 1024px`):** Single `40×40px` menu toggle button opening a clean slide-down drawer (`250ms` open / `150ms` close, `Escape` closes).
   - **Theme Flip Rule:** Starts in `data-theme="cinematic"` (transparent background with subtle `rgba(11,33,25,0.22)` backdrop blur `8px`, white ink, white solid `Daftar PSB` button with `#133A2C` text). The instant scroll passes the bottom of Zone 1 (`scrollY >= flightBottom - 72`), switches cleanly once to `data-theme="editorial"` (solid `#FFFFFF`, `1px solid #E4E6E3` border-bottom, `#111513` ink, `#133A2C` solid `Daftar PSB` button with white text).
4. **Zone 1 (`<section id="campus-flight">`):** Full-bleed scroll-scrubbed opening + 24-hour walkthrough (`height: 580vh` desktop, `380vh` mobile).
5. **Zone 2 (`<main id="editorial-content">`):**
   - `#ringkasan-angka`: Inline 4-column tabular metrics band (`bg: #FFFFFF`).
   - `#pilar-tmi`: Blendy + Ember & Bun interactive 4-pillar TMI showcase (`bg: #FAFAF9`).
   - `#prestasi`: 3-card Prestasi Terbaru grid (`bg: #FFFFFF`) with Detail Lightbox Modal.
   - `#warta-agenda`: Split 7-col Warta Terbaru (with full Article Reader Drawer) + 5-col Agenda Terdekat WIB (`bg: #FAFAF9`).
   - `#cta-psb`: Architectural Deep Forest `#133A2C` PSB Conversion Band.
   - `<footer>`: Official Al-Muflihin Cirebon Footer (`#133A2C`, top border `rgba(255,255,255,0.14)`).
6. **Floating WhatsApp Quick-Action Button (`#wa-fab`, fixed bottom-right `right: 24px; bottom: 24px; z-index: 45`):**
   - `56×56px` desktop (`50×50px` mobile) circle in `#133A2C` with `1.5px solid rgba(255,255,255,0.45)` ring and crisp WhatsApp/chat stroke SVG.
   - Clicking toggles `#wa-popover` (`250ms` open / `150ms` close, positioned above the button) offering 3 actions:
     1. `Isi Formulir PSB (6 Kolom)` -> opens PSB Drawer
     2. `Chat Langsung Panitia WA` -> opens `https://wa.me/6282120275420` (`target="_blank" rel="noopener noreferrer"`)
     3. `Lihat Jadwal Gelombang 2` -> opens PSB Drawer scrolled to wave summary
7. **Interactive Overlays (`z-index: 60`):**
   - `#psb-drawer`: Slide-over right drawer (`max-width: 520px`, `100%` on mobile) with Gelombang 2 summary + live 6-field PSB form + inline errors + WhatsApp launch + `"Salin Format Pendaftaran"` clipboard fallback.
   - `#prestasi-modal`: Centered editorial lightbox (`max-width: 720px`) for clicked Prestasi cards.
   - `#warta-drawer`: Slide-over reading drawer (`max-width: 680px`) rendering the full article body (`max-width: 62ch`) + `"Bagikan ke WhatsApp"` button.
   - `#route-toast`: Non-intrusive bottom-left editorial status toast (`role="status" aria-live="polite"`) for secondary route previews (`/profil`, `/galeri`, `/kontak`, etc.).

---

## Part 5: Zone 1 Scroll-Scrubbed Flight Engine

### 5.1 Scroll-to-Timeline Math
- Load Lenis `1.1.13` (`https://unpkg.com/lenis@1.1.13/dist/lenis.min.js`) with `defer`. Guard initialization with `typeof Lenis !== "undefined"` so offline `file://` opens fall back gracefully to native scrolling.
- Initialize Lenis **only** when `!prefersReducedMotion && window.innerWidth > 820`:
  `new Lenis({ duration: 1.25, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, syncTouch: false, autoRaf: false })`.
- Call `lenis.raf(now)` inside the single `requestAnimationFrame` loop. Pause Lenis (`lenis.stop()`) while any modal/drawer is open; resume (`lenis.start()`) on close.
- Map scroll position to virtual timeline `T_END = 10`:
  ```js
  const rectTop = flightSection.offsetTop;
  const scrollable = Math.max(1, flightSection.offsetHeight - window.innerHeight);
  const target = clamp(((scrollY - rectTop) / (scrollable * 0.96)) * 10, 0, 10);
  ```
- Damped lerp follow every frame:
  `const lerpFactor = window.innerWidth <= 820 ? 0.14 : 0.085;`
  `cur += (target - cur) * lerpFactor;` (snap to `target` when `Math.abs(target - cur) < 0.0005`).
- Keyframe interpolation easing:
  `const easeQuad = x => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);`

### 5.2 Per-Scene Cover-Fit & Pan-Clamping
Each `.flight-layer[data-k="0..5"]` stores its natural aspect ratio `ar` (defaulting to the table in Part 3 and updating on `img.naturalWidth / img.naturalHeight`).
On every resize and render:
```js
const iw = W / H > ar ? W : H * ar;
const ih = W / H > ar ? W / ar : H;
const maxPanX = Math.max(0, (iw * sc - W) / (2 * W));
const maxPanY = Math.max(0, (ih * sc - H) / (2 * H));
px = clamp(px, -maxPanX, maxPanX);
py = clamp(py, -maxPanY, maxPanY);
```
Layer applies `opacity`, `transform: translate3d(${px * W}px, ${py * H}px, 0) scale(${sc})`, and `visibility: o > 0.002 ? "visible" : "hidden"`. Zero exposed background edges at any aspect ratio.

### 5.3 Exact Scene Keyframes `[t, opacity, scale, panX, panY]`

| `k` | Scene | Keyframes `[t, opacity, scale, panX, panY]` |
| :--- | :--- | :--- |
| `0` | Hero Panorama (`profil-01.jpg`) + Finale Veil | `[0.0, 1, 1.00, 0, 0]`, `[1.05, 1, 1.04, 0, 0]`, `[1.45, 1, 1.24, 0, -0.04]`, `[1.75, 0, 1.32, 0, -0.06]`, `[8.85, 0, 1.14, 0, 0]`, `[9.20, 1, 1.06, 0, 0]`, `[10.0, 1, 1.00, 0, 0]` |
| `1` | Courtyard Arrival (`hero-01.jpg`) | `[1.35, 0, 1.20, 0, 0.04]`, `[1.72, 1, 1.08, 0, 0]`, `[2.35, 1, 1.16, -0.02, -0.02]`, `[2.70, 0, 1.28, -0.04, -0.04]` |
| `2` | `04.00 WIB` Masjid (`story-01.jpg`) | `[2.40, 0, 1.16, 0.03, 0]`, `[2.75, 1, 1.04, 0.01, 0]`, `[3.95, 1, 1.12, -0.02, 0]`, `[4.35, 0, 1.22, -0.04, 0]` |
| `3` | `07.00 WIB` Kelas TMI (`story-02.jpg`) | `[4.00, 0, 1.15, -0.02, 0]`, `[4.38, 1, 1.04, 0, 0]`, `[5.60, 1, 1.12, 0.02, -0.01]`, `[6.00, 0, 1.22, 0.04, -0.02]` |
| `4` | `14.00 WIB` Asrama (`story-03.jpg`) | `[5.65, 0, 1.18, 0, 0.03]`, `[6.05, 1, 1.04, 0, 0]`, `[7.25, 1, 1.14, 0, -0.02]`, `[7.65, 0, 1.26, 0, -0.04]` |
| `5` | `16.00 · 21.00 WIB` Ekskul (`story-04.jpg`) | `[7.30, 0, 1.15, 0.02, 0]`, `[7.68, 1, 1.04, 0, 0]`, `[8.85, 1, 1.12, -0.02, 0]`, `[9.20, 0, 1.20, -0.03, 0]` |

### 5.4 Exact Pinned Architectural Hotspot Tags `(u, v)`

Map image-normalized `(u, v)` on scene `k` to viewport pixels each frame:
`x0 = (W - iw) / 2 + u * iw`, `y0 = (H - ih) / 2 + v * ih`
`x = W / 2 + (x0 - W / 2) * sc + px * W`, `y = H / 2 + (y0 - H / 2) * sc + py * H`
Clamp `x` strictly to `[tagWidth / 2 + 12, W - tagWidth / 2 - 210]` on desktop (keeping hotspots cleanly left of the right vertical chapter rail) and `[tagWidth / 2 + 12, W - tagWidth / 2 - 12]` on mobile, and clamp `y` to `[132, H - 150]` on desktop (`[124, H - 205]` on mobile). Use `overflow: clip` (never `overflow: hidden`) on `#flight-stage` and `#pillar-stage` so programmatic focus/scroll calls can never scroll the sticky stage internally.

| Tag Label | `k` | `u` | `v` | Visible Window `[in, out]` |
| :--- | :--- | :--- | :--- | :--- |
| `SERAMBI KAMPUS` | `1` | `0.26` | `0.44` | `[1.78, 2.38]` |
| `PENDOPO MASJID` | `1` | `0.68` | `0.36` | `[1.88, 2.38]` |
| `HALAQAH HIFDZUL QUR'AN` | `2` | `0.69` | `0.65` | `[2.88, 3.92]` |
| `ARSITEKTUR MASJID PONDOK` | `2` | `0.76` | `0.32` | `[3.00, 3.92]` |
| `KELAS TERPADU SMP & MA` | `3` | `0.62` | `0.54` | `[4.50, 5.55]` |
| `BAHASA ARAB & INGGRIS AKTIF` | `3` | `0.26` | `0.32` | `[4.62, 5.55]` |
| `KAMAR ASRAMA TERTIB` | `4` | `0.18` | `0.50` | `[6.15, 7.20]` |
| `RUANG BELAJAR & MUSYRIF 24 JAM` | `4` | `0.38` | `0.72` | `[6.25, 7.20]` |
| `TAMAN LINGKUNGAN ASRI` | `4` | `0.76` | `0.46` | `[6.35, 7.20]` |
| `KEPEMIMPINAN OSAM & PRAMUKA` | `5` | `0.40` | `0.54` | `[7.80, 8.80]` |
| `MUHADHOROH TIGA BAHASA` | `5` | `0.73` | `0.54` | `[7.92, 8.80]` |

Each tag renders as `<span>LABEL</span><i></i><b></b>` positioned with `transform: translate(-50%, -100%)` so the `7px` white dot `<b>` anchors directly onto `(x, y)`, the `1px` vertical stem `<i>` grows `0 -> 40px` (`28px` on mobile) over `420ms`, and the label badge scales `0.94 -> 1.0` with subtle overshoot `cubic-bezier(0.2, 0.9, 0.25, 1.2)`.

### 5.5 Zone 1 HUD Elements & Interactive Controls
- **Hero Overlay (`#flight-hero`, visible `t < 1.48`):**
  - Fade factor `hk = clamp((t - 1.02) / 0.45, 0, 1)`; applies `opacity: 1 - hk`, `filter: blur(${8 * hk}px)`, `transform: translateY(${-28 * hk}px)`, `pointer-events: hk > 0.5 ? "none" : "auto"`.
  - Contains strictly 4 text blocks: Arabic greeting (`Amiri`, `dir="rtl" lang="ar"`), 2-line serif H1 (`Generasi Shalih, Cerdas & Berprestasi`), 18-word subtext, and CTA row (`Daftar PSB` primary white button + `Mulai Tur Kampus` outlined ghost button jumping to `t = 2.95`).
  - Staggered load entrance once `document.fonts.ready` resolves (failsafe `2.4s`): `850ms`, `cubic-bezier(0.2, 0.8, 0.2, 1)`, headline rises `24px` with `blur(10px) -> blur(0)`, delays `80ms`, `160ms`, `240ms`, `320ms`.
- **Right Vertical Chapter Rail (`#flight-rail`, clickable stops):**
  - 6 milestone stops (`0.00` KAMPUS, `1.95` GERBANG, `3.30` 01 MASJID, `4.95` 02 KELAS TMI, `6.60` 03 ASRAMA, `8.25` 04 EKSKUL) + rolling phase name + contextual metric (`24 JAM · MUSYRIF` during Asrama, `6 TAHUN · TMI` during Kelas, `2003 · CIREBON` on Kampus). Clicking any stop smooth-scrolls to its exact `t` target.
- **Bottom-Left Rolling Clock & Chapter Summary (`#flight-chapter`, visible `1.65 <= t < 9.05`):**
  - Rolling mono slot for WIB timestamp (`HALAMAN UTAMA` -> `04.00 WIB` -> `07.00 WIB` -> `14.00 WIB` -> `16.00 · 21.00 WIB`), serif chapter title, and concise 1-sentence description.
- **Bottom-Center Scrubbed 24-Hour Timeline (`#flight-timeline`, visible `2.45 <= t < 9.05`):**
  - Horizontal hairline with 4 ticks (`04:00`, `07:00`, `14:00`, `21:00`), moving scrub dot positioned by `f = clamp((t - 2.55) / (8.95 - 2.55), 0, 1)`, and live phase label (`SUBUH & TAHFIDZ`, `AKADEMIK TMI`, `ASRAMA & FASILITAS`, `EKSKUL & MUHADHOROH`).
  - Progress dashes (5 crisp horizontal bars below or paired cleanly with controls) showing active beat.
- **Left/Right Jump Arrows (`#flight-prev`, `#flight-next`) & Escape Hatch (`#flight-skip`):**
  - Arrows step cleanly through milestone beats `[0, 1.95, 3.30, 4.95, 6.60, 8.25, 9.60]`.
  - `#flight-skip` button (`Lewati Tur ↓`, always accessible at bottom-right of the stage) smooth-scrolls straight past Zone 1 to `#ringkasan-angka`.
- **Closing Finale Veil (`#flight-finale`, visible `t >= 9.15`):**
  - Deep Forest translucent veil (`rgba(11, 33, 25, 0.72)`) over `SCENE-0`, crisp vertical hairline trace (`#flight-trace`, `2px` wide `#E8EFEA`, `scaleY(0 -> 1)` across `t = 9.35 -> 9.95`), staggered blur-to-sharp entrance of closing headline (`Pendidikan 24 Jam untuk Masa Depan Ananda`), short subtitle, and 2 CTAs (`Daftar PSB 2027/2028` -> PSB Drawer, `Jelajahi Ringkasan ↓` -> `#ringkasan-angka`).
- **Dormant Video Upgrade Hook:**
  - Mount `<canvas id="flight-video" aria-hidden="true"></canvas>` inside `#flight-stage` (default `opacity: 0; pointer-events: none;`).
  - Expose `window.AL_MUFLIHIN_FLIGHT = { getTimeline, jumpTo, attachTransitionClips }` where `attachTransitionClips(manifest)` registers future clip descriptors cleanly with zero external `mp4box.js` network load in Stage 1.

---

## Part 6: Zone 2 Blendy 4-Pillar TMI Interactive Wipe Engine

Located inside `#pilar-tmi` as a crisp framed editorial stage (`border-radius: 8px; border: 1px solid var(--border); overflow: hidden;`).

### 6.1 Four Pillars & Light Architectural Surface Tints (Zero Dark Flip)

| Index | Tab Label | Backdrop Color | Watermark Word | Photo | Leader-Line Highlights (3 per Slide) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0` | `01 Tahfidz & Ibadah` | `#FFFFFF` | `QUR'AN` | `prog-01.jpg` | `Halaqah rutin dua kali sehari` · `Setoran talaqqi bersanad` · `Pembiasaan Tahajjud & Subuh` |
| `1` | `02 Bahasa Aktif` | `#EAF2EE` | `LUGHAH` | `prog-02.jpg` | `Wajib komunikasi Arab & Inggris` · `Mufradat & Vocab pagi harian` · `Pidato tiga bahasa Muhadhoroh` |
| `2` | `03 Kurikulum TMI` | `#F3F4F2` | `MANHAJ` | `fasilitas-01.jpg` | `Manhaj Darunnajah & Gontor` · `Ijazah TMI & kesetaraan SMP/MA` · `Kajian kitab kuning & sains` |
| `3` | `04 Kepemimpinan` | `#EDEBE4` | `QADAH` | `fasilitas-02.jpg` | `Amanah pengurus santri OSAM` · `Micro Teaching kelas akhir` · `Pramuka, Taekwondo & PPM` |

### 6.2 Measured `970ms` Clip-Path Wipe & Multi-Depth Parallax Math
- **Exact 16-point Blendy coverage table (`cover(t)`):**
  ```js
  const COVER_CURVE = [
    [0, 0], [0.031, 0.006], [0.134, 0.012], [0.206, 0.023],
    [0.278, 0.047], [0.34, 0.07], [0.412, 0.105], [0.485, 0.158],
    [0.546, 0.246], [0.583, 0.55], [0.62, 0.825], [0.69, 0.9],
    [0.79, 0.94], [0.85, 0.956], [0.93, 0.975], [1, 1]
  ];
  ```
  Interpolate between adjacent points using `smoothstep(k) = k * k * (3 - 2 * k)`.
- **Transition parameters:** `DUR = 970` ms, `IN_DELAY = 0.50`, `IN_DUR = 0.42`, `easeOutQuad(k) = 1 - (1 - k) * (1 - k)`.
- **Outgoing Slide A (`z-index: 2`):**
  - `clipPath`: forward (`dir > 0`) -> `inset(0 ${c * 100}% 0 0)`; backward (`dir < 0`) -> `inset(0 0 0 ${c * 100}%)`.
  - All 3 layers translate horizontally by `translate3d(${-dir * c * 0.14 * stageW}px, 0, 0)`.
- **Incoming Slide B (`z-index: 1`, revealed underneath):**
  - `k = easeOutQuad(clamp((t - 0.50) / 0.42, 0, 1))` (loop runs until both `t >= 1` and `k >= 1`).
  - Depth parallax per layer:
    - `.pillar-layer-word`: `translate3d(${dir * (1 - k) * 0.38 * stageW}px, 0, 0)`
    - `.pillar-layer-photo`: `translate3d(${dir * (1 - k) * 0.18 * stageW}px, 0, 0)`
    - `.pillar-layer-copy`: `translate3d(${dir * (1 - k) * 0.52 * stageW}px, 0, 0)`
  - **Ember & Bun Animated Leader Lines:** Each of the 3 highlight rows inside `.pillar-layer-copy` includes a `1.5px` Deep Forest hairline stem whose `scaleX` grows from `0.20` to `1.00` via `easeOutCubic(t) = 1 - Math.pow(1 - t, 3)` staggered by `60ms` once the incoming slide settles (`k > 0.35`).
- **Gliding Active Tab Underline:** Single `2px` `#133A2C` bar below the tab buttons, animating `transform: translateX(btn.offsetLeft)` and `width: btn.offsetWidth` over `600ms cubic-bezier(0.65, 0, 0.35, 1)`.
- **Interrupt Safety:** If a user clicks a different tab mid-transition, cancel the active `requestAnimationFrame` cleanly, snap previous styles, and launch the requested transition immediately so layers never lock or lose `z-index`.
- **Controls & Autoplay:** Corner Prev/Next arrow buttons, `ArrowLeft`/`ArrowRight` keyboard support when section is active/focused, horizontal pointer swipe (`|dx| > 45px` and `|dx| > |dy|`), and gentle `6000ms` autoplay that pauses `10000ms` after any user interaction (paused when tab is hidden or under `prefers-reduced-motion: reduce`).
- Expose `window.AL_MUFLIHIN_PILLARS = { goTo, getCurrent }`.

---

## Part 7: Complete Al-Muflihin Seed Copy (Verbatim, Zero Em-Dashes, Zero Emojis)

### 7.1 Identity & Hero
- **Institution:** `Pondok Pesantren Al-Muflihin`
- **Arabic Name:** `مَعْهَدُ الْمُفْلِحِينَ الْإِسْلَامِي`
- **Arabic Greeting:** `أَهْلًا وَسَهْلًا بِكُمْ فِي مَعْهَدِ الْمُفْلِحِينَ الْإِسْلَامِي`
- **Hero H1:** `Generasi Shalih,` `<br>` `Cerdas & Berprestasi` (`Cerdas` styled in italic serif with `leading-[1.15]` + `pb-1`)
- **Hero Subtext:** `Pendidikan berasrama TMI 6 tahun bermanhaj Darunnajah dan Gontor di Cirebon: ilmu agama, bahasa aktif, dan karakter mandiri.`
- **Hero CTAs:** Primary `Daftar PSB` · Secondary `Mulai Tur Kampus`

### 7.2 Inline Metrics Band
1. `Sistem TMI Sejak`: `2003`
2. `Santri Aktif`: `648` `Santri`
3. `Alumni Tersebar`: `1.485` `Alumni`
4. `Dewan Asatidz`: `68` `Pendidik`

### 7.3 Zone 1 Walkthrough Chapters
1. **Babak 01 · `04.00 WIB` · Masjid & Pembinaan Ibadah:** `Hari dimulai di masjid pondok sebelum fajar dengan qiyamul lail, Shalat Subuh berjamaah, dzikir pagi, dan halaqah Hifdzul Qur'an yang dibimbing langsung para musyrif.`
2. **Babak 02 · `07.00 WIB` · Ruang Kelas & Manhaj TMI:** `Kegiatan belajar formal Tarbiyatul Mu'allimin al-Islamiyah (TMI) memadukan kurikulum pesantren bermanhaj Darunnajah dan Gontor dengan jenjang SMP/MTs serta SMA/MA secara terpadu.`
3. **Babak 03 · `14.00 WIB` · Tur Asrama & Fasilitas Pondok:** `Usai KBM siang, santri kembali ke asrama yang bersih, tertib, dan terpisah antara putra dan putri dalam pengawasan musyrif 24 jam.`
4. **Babak 04 · `16.00 · 21.00 WIB` · Ekstrakurikuler & Kepemimpinan:** `Sore hingga malam menjadi ruang menempa bakat dan jiwa kepemimpinan melalui OSAM, Pramuka, Taekwondo, latihan pidato tiga bahasa (Muhadhoroh), serta belajar malam terbimbing.`

### 7.4 Prestasi Terbaru (3 Seed Cards + Lightbox)
1. **Nasional · 18 Nov 2025:** `3 Medali Emas Kejuaraan Taekwondo Nasional Putri U-16` · Penerima: `Kontingen Taekwondo Putri U-16` · Ajang: `Kejuaraan Nasional Taekwondo Pelajar · Yogyakarta` · Ringkasan: `Kontingen santri putri Pondok Pesantren Al-Muflihin berhasil membawa pulang tiga medali emas pada nomor kyorugi dan poomsae tingkat nasional di Yogyakarta.`
2. **Kabupaten · 24 Okt 2025:** `Juara 1, 2 & 3 Musabaqah Tilawatil Qur'an (MTQ) ke-51` · Penerima: `Kafilah Tilawah Al-Qur'an Al-Muflihin` · Ajang: `MTQ ke-51 Tingkat Kabupaten Cirebon · Kabupaten Cirebon` · Ringkasan: `Santri kafilah Al-Muflihin menorehkan prestasi di tiga cabang tilawah dan tahfidz pada gelaran MTQ ke-51 tingkat Kabupaten Cirebon.`
3. **Provinsi · 12 Feb 2026:** `Juara 1 Inovasi Pembelajaran Kitab Kuning` · Penerima: `Ustadz Ahmad Fauzi, S.Pd.I` · Ajang: `Apresiasi Guru Pesantren Jawa Barat · Bandung, Jawa Barat` · Ringkasan: `Dewan asatidz Pondok Pesantren Al-Muflihin meraih juara pertama tingkat Provinsi Jawa Barat atas inovasi metode pengajaran kitab kuning komunikatif di kelas TMI.`

### 7.5 Warta Terbaru (3 Seed Stories + Reader Drawer) & Agenda Terdekat (WIB)
- **Warta 1 (`Kegiatan Santri` · `28 Juli 2026` · `4 menit baca` · `Humas Pondok Pesantren Al-Muflihin`):**
  - Title: `Pagelaran Seni Panggung Gembira & Khutbatul Arsy 2026`
  - Excerpt: `Rangkaian Pekan Perkenalan Khutbatul Arsy ditutup khidmat lewat Pagelaran Seni Panggung Gembira yang dikelola penuh oleh santri akhir TMI.`
  - Body Paragraphs:
    1. `Pondok Pesantren Al-Muflihin kembali menggelar rangkaian Pekan Perkenalan Khutbatul Arsy pada awal tahun ajaran baru sebagai sarana meneguhkan nilai Panca Jiwa, motto pondok, serta budaya disiplin bagi seluruh santri lama maupun santri baru.`
    2. Heading `Pendidikan Kemandirian Lewat Panggung Gembira` + `Sebagai puncak acara, santri kelas akhir TMI mempersembahkan Pagelaran Seni Panggung Gembira di hadapan Pimpinan Pondok, dewan asatidz, dan para tamu undangan. Seluruh perencanaan acara, tata panggung, naskah drama berbahasa Arab dan Inggris, hingga pengelolaan logistik dirancang dan dijalankan langsung oleh panitia santri di bawah bimbingan guru.`
    3. Quote: `"Panggung Gembira bukan sekadar hiburan, melainkan laboratorium kepemimpinan tempat santri belajar merancang visi, bekerja dalam tim, dan mempertanggungjawabkan amanah."` (Attribution: `Pimpinan Pondok Pesantren Al-Muflihin`)
    4. `Melalui kegiatan ini, santri baru memperoleh gambaran utuh tentang dinamika pendidikan 24 jam di Al-Muflihin yang memadukan kedalaman spiritual, keluwesan bahasa, dan kreativitas seni bernapaskan Islam.`
- **Warta 2 (`Akademik TMI` · `5 Februari 2026` · `3 menit baca` · `Bidang Pengajaran TMI`):**
  - Title: `Micro Teaching & PPM Santri Akhir TMI Tahun 2026`
  - Excerpt: `Santri kelas akhir TMI menjalani ujian praktik mengajar Amaliyatut Tadris dan bersiap terjun dalam Praktik Pengabdian Masyarakat di wilayah Cirebon.`
  - Body Paragraphs:
    1. `Memasuki semester akhir pendidikan 6 tahun, santri kelas 6 TMI Pondok Pesantren Al-Muflihin mengikuti rangkaian Amaliyatut Tadris (Micro Teaching). Program ini menjadi salah satu pilar penting manhaj pendidikan Darunnajah dan Gontor dalam membentuk kader pendidik yang siap mengabdi.`
    2. Heading `Persiapan I'dad dan Evaluasi Dewan Guru` + `Sebelum tampil mengajar di kelas, setiap santri menyusun persiapan mengajar tertulis (i'dad) dalam Bahasa Arab atau Bahasa Inggris sesuai bidang studi yang diujikan. Dewan asatidz bersama rekan sekelas kemudian memberikan catatan evaluasi terkait penguasaan materi, ketepatan metodologi, dan keteladanan sikap di depan murid.`
    3. `Usai menuntaskan tahap Micro Teaching, santri akhir dijadwalkan mengikuti Praktik Pengabdian Masyarakat (PPM) untuk mendampingi kegiatan belajar Al-Qur'an, majelis taklim, dan aktivitas sosial di desa binaan sekitar Kabupaten Cirebon.`
- **Warta 3 (`Prestasi` · `20 November 2025` · `3 menit baca` · `Humas Pondok Pesantren Al-Muflihin`):**
  - Title: `Kontingen Taekwondo Putri Al-Muflihin Raih 3 Medali Emas Nasional`
  - Excerpt: `Tiga santri putri kategori U-16 sukses mempersembahkan medali emas dalam ajang Kejuaraan Nasional Taekwondo Pelajar di Yogyakarta.`
  - Body Paragraphs:
    1. `Kabar membanggakan datang dari arena Kejuaraan Nasional Taekwondo Pelajar yang berlangsung di Yogyakarta. Kontingen Taekwondo Putri U-16 Pondok Pesantren Al-Muflihin berhasil meraih tiga medali emas setelah melalui serangkaian pertandingan ketat melawan atlet pelajar dari berbagai provinsi.`
    2. Heading `Buah Kedisiplinan Latihan di Lingkungan Pondok` + `Capaian ini menjadi bukti bahwa jadwal pendidikan pesantren yang padat tidak menghalangi santri untuk berprestasi di bidang olahraga. Latihan teratur yang dilaksanakan pada sesi sore ekstrakurikuler melatih daya tahan fisik, fokus, serta sportivitas tinggi tanpa meninggalkan kewajiban belajar TMI dan setoran hafalan Al-Qur'an.`
    3. `Pihak pesantren menyampaikan apresiasi kepada pelatih, pembina ekstrakurikuler, dan seluruh santri yang telah menjaga nama baik Pondok Pesantren Al-Muflihin di tingkat nasional.`
- **Agenda Terdekat (3 Upcoming WIB Entries):**
  1. `14 Mar` · `PSB` · `Ujian Seleksi & Wawancara PSB Gelombang 2` · `Kompleks Kampus Pondok Pesantren Al-Muflihin, Gebang Ilir` · `14 Mar 2027`
  2. `17 Mar` · `PSB` · `Pembukaan Pendaftaran PSB Gelombang 3 TA 2027/2028` · `Sekretariat PSB & Layanan Daring Al-Muflihin` · `17 Mar 2027`
  3. `18 Mei` · `Akademik` · `Ujian Lisan (Syafahi) & Tulis (Tahriri) Akhir Tahun TMI` · `Ruang Kelas TMI Putra & Putri Al-Muflihin` · `18 Mei 2027`

### 7.6 PSB 6-Field Form & WhatsApp Message Template
- **Academic Year:** `2027/2028` · **Active Wave:** `Gelombang 2 (16 Des · 14 Mar)` · **Fee:** `Rp 250.000` · **WhatsApp:** `6282120275420` (`+62 821-2027-5420`)
- **6 Fields (Zero NIK):**
  1. `Nama Lengkap Calon Santri` (required, 3 to 80 chars)
  2. `Jenis Kelamin` (segmented radio: `Putra` / `Putri`)
  3. `Jenjang Pendidikan Tujuan` (select: `SMP / Kelas 1 TMI (Lulusan SD/MI)` / `MA / Kelas 4 TMI (Lulusan SMP/MTs)`)
  4. `Asal Sekolah` (required, 3 to 100 chars)
  5. `Kota / Kabupaten Asal` (required, 2 to 60 chars)
  6. `Nama Orang Tua / Wali` (required, 3 to 80 chars)
- **WhatsApp Formatted Message:**
  ```text
  Assalamu'alaikum Wr. Wb.
  Panitia PSB Pondok Pesantren Al-Muflihin Cirebon,

  Saya ingin mendaftarkan / menanyakan informasi PSB Tahun Ajaran 2027/2028:

  - Nama Calon Santri: {studentName}
  - Jenis Kelamin: {gender}
  - Jenjang Tujuan: {educationLevel}
  - Asal Sekolah: {originSchool}
  - Kota/Kabupaten: {city}
  - Nama Orang Tua/Wali: {guardianName}

  Mohon arahan langkah pendaftaran selanjutnya. Terima kasih.
  ```
- **Privacy Note below submit:** `Data formulir ini langsung dikirim ke WhatsApp resmi Panitia PSB dan tidak disimpan di database publik.`

### 7.7 Official Address & Footer Links
- **Address:** `Jln. Soekarno Hatta Blok Belong, Desa Gebang Ilir, Kec. Gebang, Kab. Cirebon, Jawa Barat 45191`
- **Sekretariat PSB:** `+62 821-2027-5420`
- **Social Channels:** Instagram (`@ponpesalmuflihin`), YouTube (`@ponpesalmuflihin`), TikTok (`@ponpesalmuflihin`), Facebook (`ponpesalmuflihin`), WhatsApp (`wa.me/6282120275420`).

---

## Part 8: Mobile `390×844`, Reduced Motion & Acceptance Checklist

### 8.1 Mobile (`<= 820px`, Verified at `390×844`)
- `overflow-x: clip` on `body`; zero horizontal overflow anywhere.
- Native touch scrolling (`syncTouch: false`, no Lenis instance on mobile).
- Zone 1 `#campus-flight` shortens to `height: 380vh`; right chapter rail condenses into a compact top-right scene pill (`01 / 04 · MASJID`); hotspot tags scale down (`9px` mono font, `24px` stem) and clamp safely inside `[14px, W - 14px]`; hero CTAs and `"Lewati Tur ↓"` maintain `>= 44px` tap targets.
- Zone 2 Blendy 4-Pillar showcase stacks vertically: horizontally scrollable tab strip with gliding underline -> `16:10` framed photo -> narrative copy + leader-line highlights -> bottom Prev/Next arrow row, while keeping the `970ms` `clip-path` wipe and touch horizontal swipe responsive.
- Drawers slide full-width on `390px` with `16px` input font size (preventing iOS Safari auto-zoom).

### 8.2 Reduced Motion (`@media (prefers-reduced-motion: reduce)`)
- Disables Lenis, damped lerp, blur animations, autoplay, and panel-wipe parallax.
- **Zone 1 Static Collapse:** `#campus-flight` switches to `height: auto`, `#flight-stage` switches to `position: relative; height: auto`, and renders a clean vertical editorial stack: full-width static Hero banner -> 4 static chapter cards pairing each photograph with its WIB timestamp, title, description, and inline facility tags below the photo (zero sticky scroll tunnel). Navbar defaults cleanly to solid editorial light styling.
- **Zone 2 Blendy Switcher:** Tab clicks and arrow buttons swap slides immediately with zero `clip-path` animation.

### 8.3 Acceptance Checklist (12 Gates)
1. Opens cleanly both via `file://` (double-click in browser) and via `http://localhost:3000/preview/beranda-cinematic.html` with zero console errors and zero broken images.
2. All 4 Google Fonts load (`Newsreader`, `Plus Jakarta Sans`, `Amiri`, `JetBrains Mono`); italic `Cerdas` shows zero clipped descenders.
3. Top AnnouncementBar scrolls off naturally and sticky `72px` navbar stays single-line, flipping smoothly once from transparent (Zone 1) to solid `#FFFFFF` + hairline (Zone 2).
4. Scrolling through Zone 1 smoothly transitions `SCENE-0 -> SCENE-5 -> Closing Hold` forwards and backwards with zero exposed image edges and accurate, clamped `(u, v)` hotspots.
5. Clicking right-rail dots, `Prev / Next` jump arrows, `Mulai Tur Kampus`, and `Lewati Tur ↓` all navigate accurately.
6. Zone 2 stays 100% light editorial (zero gradients, zero heavy shadows, zero dark slide flips, `#FFFFFF / #EAF2EE / #F3F4F2 / #EDEBE4` pillar tints).
7. Clicking tabs, corner arrows, keyboard arrows, or swiping on the 4-Pillar TMI Showcase plays the measured `970ms` `clip-path` wipe with multi-depth parallax, gliding underline, and growing leader lines; rapid clicks never stick.
8. Clicking any Prestasi card opens the Detail Lightbox Modal; `Escape` and backdrop click close it cleanly and restore focus.
9. Clicking any Warta card opens the Article Reader Drawer with full body and working WhatsApp share link.
10. Clicking `Daftar PSB` or Floating WA -> Formulir opens the 6-field PSB Drawer; empty submit shows inline errors below inputs; valid submit builds encoded `wa.me/6282120275420?text=...` and `"Salin Format Pendaftaran"` copies the exact formatted message.
11. At `390×844` mobile, `document.documentElement.scrollWidth <= window.innerWidth`, all buttons stay tappable (`>= 44px`), and no text overlaps the navbar or bottom controls.
12. Zero em-dashes (`—`) and zero emojis appear anywhere in rendered Indonesian UI text.

---

## Part 9: Stage 2 Next.js App Router + `motion/react` + Sanity CMS Porting Blueprint

> Execute this stage **only after** the standalone HTML preview (`public/preview/beranda-cinematic.html`) is approved by the user.

### 9.1 Scoped Amendments Required in `AGENTS.md` & PRD Section 4
Before editing `src/`, amend `AGENTS.md` Section 3 and `docs/PRD_Pondok_Pesantren_Al_Muflihin.md` Section 4.2 to codify the **Zone 1 / Zone 2 Boundary**:
- **Zone 1 (Beranda Opening & 24-Hour Campus Flight only):** Permits full-bleed photography with top/bottom edge-only protective legibility scrims (`rgba(11,33,25,0.58)` fading to transparent across the central 48%), translucent architectural hotspot pins (`rgba(11,33,25,0.76)`), and adaptive transparent-to-light navbar on `/` only.
- **Zone 2 (Lower Beranda + all 7 secondary routes `/profil`, `/pendidikan`, `/prestasi`, `/warta`, `/galeri`, `/psb`, `/kontak`):** Preserves 100% of existing flat light editorial locks (zero gradients, zero heavy shadows, zero text over content photos).

### 9.2 Clean Architecture Mapping (`src/features/*` & `src/shared/*`)
- **Keep `src/app/(site)/page.tsx` thin (RSC):** Continue fetching from `profilRepository`, `pendidikanRepository`, `prestasiRepository`, `wartaRepository`, and `psbRepository` on the server; pass typed props to isolated `'use client'` leaf components.
- **`src/features/profil/ui/CampusFlightHero.tsx` (`'use client'`):** Replaces current split Hero + `CampusWalkthroughStory` on `/`.
  - **CRITICAL `AGENTS.md` Motion Rule:** Port the `0.0 -> 10.0` timeline from vanilla `scrollY` to pure `motion/react` `useScroll({ target, offset: ["start start", "end end"] })` + `useSpring(scrollYProgress, { stiffness: 110, damping: 24, mass: 0.25 })` + `useTransform` `MotionValue`s on GPU `transform` & `opacity` only (**zero `window.addEventListener('scroll')`**, **zero `useState` on continuous scroll ticks**). Discrete chapter-index changes for rolling labels/aria updates use `useMotionValueEvent` only when the integer chapter index changes (6 discrete transitions total, never per-frame ticks).
  - Read `useReducedMotion()` to render the static vertical stack cleanly with zero sticky scroll tunnel.
- **`src/features/pendidikan/ui/PillarWipeShowcase.tsx` (`'use client'`):** Replaces the static Bento Grid on `/`, implementing the exact `970ms` Blendy `cover(t)` `clip-path` wipe via `requestAnimationFrame` or `motion` `animate`, shared-layout `layoutId="pillar-tab-underline"`, and leader-line scaleX animations. Consumes `bentoPillars` + `highlights` from `pendidikanRepository` (Sanity-ready).
- **`src/shared/ui/Navbar.tsx` (`'use client'`):** Add optional `cinematicStart` prop active only on `pathname === "/"` using a single `IntersectionObserver` sentinel at the bottom of Zone 1 to flip `data-theme="cinematic" -> "editorial"` cleanly with zero scroll listener.
- **`src/shared/ui/FloatingPsbButton.tsx` (`'use client'`):** Persistent bottom-right quick-action button on `(site)/layout.tsx` linking directly to `/psb` and `wa.me/{panitiaWhatsapp}` (config pulled from `psbRepository`).
- **Sanity Schema Extensions (Phase 2):** Add optional `hotspots[]` (`label`, `u`, `v`, `inTime`, `outTime`) and optional `transitionClipUrl` field to `profilPesantren.walkthroughChapters[]` so Pesantren staff can swap real photography (and optionally attach transition clips later) without developer edits.

---

## Appendix A: Optional WebCodecs + `mp4box` Transition Video Upgrade

When Pondok Pesantren Al-Muflihin later produces 4-second drone or AI transition MP4 clips (H.264, `1920×1080`, `25fps`, CORS-enabled) flying between `SCENE-0 -> SCENE-1 -> ... -> SCENE-5`, upgrade `#flight-video` cleanly without rewriting any HUD or hotspot code:

1. **Inline Blob Worker:** Import `https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js`, fetch each clip with `{ mode: "cors" }`, demux all samples (`setExtractionOptions(track.id, null, { nbSamples: 100000 })`), extract the `avcC`/`hvcC` decoder description (skipping the 8-byte box header), and decode via WebCodecs `VideoDecoder`.
2. **OffscreenCanvas JPEG Encoder Pool:** Fan decoded `VideoFrame`s across 3 encoder workers drawing to `OffscreenCanvas` (`1600×900` desktop, `1280×720` mobile, JPEG quality `0.88`) with back-pressure (`out <= 16`, `decodeQueueSize <= 6`).
3. **Main-Thread ImageBitmap LRU Cache:** Maintain a `70`-entry desktop (`40`-entry mobile) LRU of `ImageBitmap`s with directional look-ahead (`+12` frames toward `target`), drawing cover-fit onto `#flight-video` during transition spans (`[1.25, 1.75]`, `[2.40, 2.75]`, `[4.00, 4.38]`, `[5.65, 6.05]`, `[7.30, 7.68]`) and crossfading seamlessly back to the razor-sharp still `<img>` during scene holds where pinned hotspots appear.
4. **Progressive Fallback:** On browsers without `VideoDecoder`, or on slow 4G (`navigator.connection?.saveData === true`), skip video decoding completely and run the photo-first keyframe engine with zero degradation.
