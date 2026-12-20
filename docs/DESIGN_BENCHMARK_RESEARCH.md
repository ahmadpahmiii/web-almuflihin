# Design & Motion Benchmark Research — Pondok Pesantren Al-Muflihin

> Comparative study of world-class institutional, architectural, and editorial company profile websites to elevate Al-Muflihin's Phase 1 preview while strictly honoring the **Editorial Academic Heritage** locks in `AGENTS.md` and `docs/PRD_Pondok_Pesantren_Al_Muflihin.md` (zero gradients, flat architectural `#FAFAF9` stone canvas, single `#133A2C` Deep Forest accent, pure `motion/react` + desktop-only `Lenis`, zero GSAP).

---

## 1. Benchmark Comparison Matrix

| Archetype & Reference Sites | Signature Design Strengths | Signature Motion Craft | Direct Takeaway for Al-Muflihin |
| :--- | :--- | :--- | :--- |
| **Elite Boarding Schools** *(Brighton College, Gordonstoun, Montgomery Bell Academy)* | Photojournalistic golden-hour campus & daily-life imagery (zero staged stock photos); dignified serif-sans typographic authority; two-click admissions funnels separated from emotional storytelling. | Atmospheric scroll pacing, split-screen student-life chapters, quiet fade transitions that let physical campus spaces breathe. | Replace wireframe boxes during development with cohesive, natural-light Indonesian pesantren documentary photography; rebalance Hero so campus photography commands immediate above-the-fold presence alongside the 2-line display headline. |
| **Architectural Monographs** *(Foster + Partners, Snøhetta)* | Swiss drafting grid discipline, crisp `1px` hairline structural rules, oversized editorial typography paired with precise monospace metadata, clean rectangular image masks with metadata placed strictly below frames. | Precision structural reveals: `1px` rules drawing smoothly across sections (`scaleX`), gentle masked image reveals (`clip-path` + subtle de-zoom `1.06 -> 1.0`), zero decorative bounce. | Introduce `AnimatedRule` hairline dividers, `EditorialImageReveal` masked photograph entrances, and crisp architectural caption strips below flagship images. |
| **Print-to-Web Editorial** *(Kinfolk, Monocle, Aesop)* | Generous negative space, asymmetrical magazine spreads, high-contrast literary serif headlines (`Newsreader`) balanced against warm natural photography and a restrained color palette. | Tactile hover depth where the outer frame stays stationary while inner photography subtly scales (`scale-[1.03]`, `500ms` exponential ease-out) and directional arrows glide (`translate-x-1`). | Keep all cards stationary on hover (preventing edge flicker), animate inner media zoom & arrow nudges, and theme browser surfaces (`::selection` + caret color in `#133A2C`). |
| **Motion-Craft Engineering** *(Studio Freight / Lenis, Linear, Stripe)* | Modular asymmetric Bento grids, razor-sharp tabular numbers, instant filter transitions with shared active indicators, strict 60fps performance budgets on mobile devices. | Desktop-only inertial Lenis scrolling, spring-damped scroll-scrubbed focal choreography (`useScroll` + `useSpring` + `useTransform`), shared-layout `layoutId` tabs, tabular metric count-up on entry. | Add `MetricCounter` tabular count-up in the Beranda stats band, `ParallaxPhoto` scroll-linked subtle depth on feature spreads, and active-chapter scroll emphasis inside `CampusWalkthroughStory` without any `useState` scroll ticks. |

---

## 2. Gap Audit on Current Phase 1 Build & Upgrade Plan

Inspecting live screenshots (`desktop-home-hero.png`, `desktop-walkthrough-mid.png`, `desktop-pendidikan.png`) against these benchmarks identified four high-leverage improvements:

1. **Photography-Led Presence (Temporary Nano Banana Assets):**
   - *Gap:* Empty grey wireframe `PlaceholderFrame` boxes made the site read like an early structural wireframe instead of a living editorial publication.
   - *Upgrade:* Generate cohesive temporary Indonesian pesantren photographs via Nano Banana (`public/images/temp/*.png`), wired centrally through `src/data/mock/tempMedia.ts` into `PlaceholderFrame`. Every slot retains its exact `shotId` contract so Phase 2/4 Sanity real-photo replacement remains a zero-rewrite 1-to-1 swap.
2. **Hero Optical Balance & Choreographed Entrance:**
   - *Gap:* `min-h-[100dvh] flex items-center` with a smaller `col-span-5` right wireframe left excessive empty vertical space above the Hero copy.
   - *Upgrade:* Balance the Hero grid (`lg:col-span-6` copy + `lg:col-span-6` dominant `4:3` architectural campus photograph with an editorial caption footer below the frame), adjust vertical alignment (`pt-12 lg:pt-16 pb-16`) so the Hero anchors confidently in the upper-middle viewport, and add a crisp masked entrance (`HeroEntrance`).
3. **Purposeful, Architectural Motion System (Pure `motion/react`, Zero GSAP):**
   - `HeroEntrance`: Coordinated entrance for Arabic greeting, masked 2-line display serif H1, subtext, CTAs, and de-zooming Hero photograph (`scale: 1.05 -> 1.0`).
   - `MetricCounter`: Smooth eased `tabular-nums` count-up for `2003`, `648`, `1.485`, and `68` (instant static value under `prefers-reduced-motion`).
   - `EditorialImageReveal` & `ParallaxPhoto`: Architectural curtain/scale reveal and subtle GPU-only scroll parallax (`y: -3% -> +3%`) on flagship editorial images.
   - `AnimatedRule`: Precision `1px` hairline drawing (`scaleX: 0 -> 1`) to punctuate major section boundaries like an architectural monograph.
   - `CampusWalkthroughStory`: Enhanced left-chapter active-state scroll emphasis via pure `MotionValue`s alongside the sequential fade-through-surface sticky photography stage (`scale: 1.0 -> 1.10 -> 1.02`).
4. **Tactile Surface Polish & Browser-Native Styling:**
   - Inner-image gentle hover scale (`group-hover:scale-[1.03]`) and arrow nudge (`group-hover:translate-x-1`) across Bento tiles, Warta cards, Prestasi cards, and Galeri frames.
   - Brand-matched `::selection` (`#133A2C` with white text) and `caret-color` in `src/app/globals.css`.
