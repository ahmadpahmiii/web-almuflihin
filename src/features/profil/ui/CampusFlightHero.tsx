"use client";

import {
  ArrowDown,
  ArrowRight,
  CaretLeft,
  CaretRight,
} from "@phosphor-icons/react";
import { useLenis } from "lenis/react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getTempMediaAsset } from "@/data/mock/tempMedia";
import type {
  MediaSlot,
  WalkthroughChapter,
  WalkthroughHotspot,
} from "@/features/profil/domain/types";
import {
  clamp,
  clampPan,
  computeCoverFit,
  easeInOutQuad,
  FLIGHT_MILESTONES,
  FLIGHT_T_END,
  mapHotspotToViewport,
  type SceneKeyframe,
  sampleSceneKeyframes,
} from "@/shared/motion/cinematicMath";
import { useZone1 } from "@/shared/motion/Zone1Context";
import { Badge } from "@/shared/ui/Badge";
import { ButtonLink } from "@/shared/ui/Button";
import { Container } from "@/shared/ui/Container";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";

export interface CampusFlightHeroProps {
  arabicGreeting: string;
  panoramaMedia: MediaSlot;
  courtyardMedia: MediaSlot;
  courtyardHotspots?: WalkthroughHotspot[];
  chapters: readonly WalkthroughChapter[];
  academicYear: string;
}

interface FlightSceneConfig {
  k: number;
  media: MediaSlot;
  defaultAr: number;
  keys: readonly SceneKeyframe[];
}

interface IndexedHotspot extends WalkthroughHotspot {
  k: number;
}

interface ChapterOverlayMeta {
  min: number;
  max: number;
  railIdx: number;
  pill: string;
  statVal: string;
  statLab: string;
  clock: string;
  title: string;
  desc: string;
}

const RAIL_STOPS = [
  { label: "KAMPUS", t: 0 },
  { label: "GERBANG", t: 1.95 },
  { label: "01 MASJID", t: 3.3 },
  { label: "02 KELAS TMI", t: 4.95 },
  { label: "03 ASRAMA", t: 6.6 },
  { label: "04 EKSKUL", t: 8.25 },
] as const;

const SCENE_KEYFRAMES: Record<number, readonly SceneKeyframe[]> = {
  0: [
    [0, 1, 1.0, 0, 0],
    [1.05, 1, 1.04, 0, 0],
    [1.45, 1, 1.24, 0, -0.04],
    [1.75, 0, 1.32, 0, -0.06],
    [8.85, 0, 1.14, 0, 0],
    [9.2, 1, 1.06, 0, 0],
    [10.0, 1, 1.0, 0, 0],
  ],
  1: [
    [1.35, 0, 1.2, 0, 0.04],
    [1.72, 1, 1.08, 0, 0],
    [2.35, 1, 1.16, -0.02, -0.02],
    [2.7, 0, 1.28, -0.04, -0.04],
  ],
  2: [
    [2.4, 0, 1.16, 0.03, 0],
    [2.75, 1, 1.04, 0.01, 0],
    [3.95, 1, 1.12, -0.02, 0],
    [4.35, 0, 1.22, -0.04, 0],
  ],
  3: [
    [4.0, 0, 1.15, -0.02, 0],
    [4.38, 1, 1.04, 0, 0],
    [5.6, 1, 1.12, 0.02, -0.01],
    [6.0, 0, 1.22, 0.04, -0.02],
  ],
  4: [
    [5.65, 0, 1.18, 0, 0.03],
    [6.05, 1, 1.04, 0, 0],
    [7.25, 1, 1.14, 0, -0.02],
    [7.65, 0, 1.26, 0, -0.04],
  ],
  5: [
    [7.3, 0, 1.15, 0.02, 0],
    [7.68, 1, 1.04, 0, 0],
    [8.85, 1, 1.12, -0.02, 0],
    [9.2, 0, 1.2, -0.03, 0],
  ],
};

function resolveImageSrc(media: MediaSlot): string | null {
  return media.imageUrl ?? getTempMediaAsset(media.shotId)?.src ?? null;
}

function getDocumentTop(el: HTMLElement): number {
  return Math.round(el.getBoundingClientRect().top + window.scrollY);
}

function InteractiveCampusFlight({
  arabicGreeting,
  panoramaMedia,
  courtyardMedia,
  courtyardHotspots,
  chapters,
  academicYear,
}: CampusFlightHeroProps) {
  const lenis = useLenis();
  const { setZone1Intersecting } = useZone1();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const layerArRef = useRef<Record<number, number>>({
    0: 16 / 9,
    1: 4 / 3,
    2: 4 / 3,
    3: 4 / 3,
    4: 4 / 3,
    5: 4 / 3,
  });
  const heroOverlayRef = useRef<HTMLDivElement>(null);
  const edgeScrimRef = useRef<HTMLDivElement>(null);
  const finaleVeilRef = useRef<HTMLDivElement>(null);
  const finaleOverlayRef = useRef<HTMLDivElement>(null);
  const traceRef = useRef<HTMLDivElement>(null);
  const chapterBoxRef = useRef<HTMLDivElement>(null);
  const timelineWrapRef = useRef<HTMLDivElement>(null);
  const timelineFillRef = useRef<HTMLDivElement>(null);
  const timelineScrubRef = useRef<HTMLDivElement>(null);
  const timelinePhaseRef = useRef<HTMLDivElement>(null);
  const hotspotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const currentTRef = useRef(0);

  const [chapterIdx, setChapterIdx] = useState(0);
  const [navBounds, setNavBounds] = useState({ atStart: true, atEnd: false });
  const [finaleOn, setFinaleOn] = useState(false);

  const scenes = useMemo<FlightSceneConfig[]>(() => {
    const ch = chapters.slice(0, 4);
    return [
      {
        k: 0,
        media: panoramaMedia,
        defaultAr: 16 / 9,
        keys: SCENE_KEYFRAMES[0],
      },
      {
        k: 1,
        media: courtyardMedia,
        defaultAr: 4 / 3,
        keys: SCENE_KEYFRAMES[1],
      },
      ...ch.map((chapter, idx) => ({
        k: idx + 2,
        media: chapter.media,
        defaultAr: 4 / 3,
        keys: SCENE_KEYFRAMES[idx + 2] ?? SCENE_KEYFRAMES[5],
      })),
    ];
  }, [panoramaMedia, courtyardMedia, chapters]);

  const hotspots = useMemo<IndexedHotspot[]>(() => {
    const list: IndexedHotspot[] = [];
    for (const pin of courtyardHotspots ?? []) {
      list.push({ ...pin, k: 1 });
    }
    chapters.slice(0, 4).forEach((chapter, idx) => {
      for (const pin of chapter.hotspots ?? []) {
        list.push({ ...pin, k: idx + 2 });
      }
    });
    return list;
  }, [courtyardHotspots, chapters]);

  const chapterMetas = useMemo<ChapterOverlayMeta[]>(() => {
    const c1 = chapters[0];
    const c2 = chapters[1];
    const c3 = chapters[2];
    const c4 = chapters[3];
    return [
      {
        min: 0,
        max: 1.65,
        railIdx: 0,
        pill: "KAMPUS · 2003",
        statVal: "2003",
        statLab: "MANHAJ TMI",
        clock: "KAMPUS AL-MUFLIHIN",
        title: "Halaman Utama Kampus",
        desc: "Kawasan pendidikan berasrama yang asri dan tertib di Gebang Ilir, Cirebon.",
      },
      {
        min: 1.65,
        max: 2.55,
        railIdx: 1,
        pill: "GERBANG · KAMPUS",
        statVal: "648",
        statLab: "SANTRI AKTIF",
        clock: "GERBANG & SERAMBI",
        title: "Selamat Datang di Kampus Pondok",
        desc: "Lingkungan belajar berasrama yang bersih, tenang, dan mudah diakses dari jalur utama Cirebon.",
      },
      {
        min: 2.55,
        max: 4.2,
        railIdx: 2,
        pill: `01 / 04 · ${c1?.timeLabel ?? "04.00 WIB"}`,
        statVal: "04.00",
        statLab: "SUBUH & TAHFIDZ",
        clock: `${c1?.timeLabel ?? "04.00 WIB"} · BABAK 01`,
        title: c1?.title ?? "Masjid & Pembinaan Ibadah",
        desc: c1?.description ?? "",
      },
      {
        min: 4.2,
        max: 5.85,
        railIdx: 3,
        pill: `02 / 04 · ${c2?.timeLabel ?? "07.00 WIB"}`,
        statVal: "6 THN",
        statLab: "SISTEM TMI",
        clock: `${c2?.timeLabel ?? "07.00 WIB"} · BABAK 02`,
        title: c2?.title ?? "Ruang Kelas & Manhaj TMI",
        desc: c2?.description ?? "",
      },
      {
        min: 5.85,
        max: 7.5,
        railIdx: 4,
        pill: `03 / 04 · ${c3?.timeLabel ?? "14.00 WIB"}`,
        statVal: "24 JAM",
        statLab: "MUSYRIF ASRAMA",
        clock: `${c3?.timeLabel ?? "14.00 WIB"} · BABAK 03`,
        title: c3?.title ?? "Tur Asrama & Fasilitas Pondok",
        desc: c3?.description ?? "",
      },
      {
        min: 7.5,
        max: 9.1,
        railIdx: 5,
        pill: "04 / 04 · 16.00 WIB",
        statVal: "18+",
        statLab: "PROGRAM & EKSKUL",
        clock: `${c4?.timeLabel ?? "16.00 · 21.00 WIB"} · BABAK 04`,
        title: c4?.title ?? "Ekstrakurikuler & Kepemimpinan",
        desc: c4?.description ?? "",
      },
      {
        min: 9.1,
        max: 10.1,
        railIdx: 5,
        pill: `PSB · ${academicYear}`,
        statVal: "24 JAM",
        statLab: "PEMBINAAN",
        clock: "SELESAI TUR",
        title: "Pendidikan 24 Jam",
        desc: "Siap menemani langkah pendidikan ananda di Pondok Pesantren Al-Muflihin.",
      },
    ];
  }, [chapters, academicYear]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.25,
  });

  const timeline = useTransform(
    smoothProgress,
    [0, 0.96, 1],
    [0, FLIGHT_T_END, FLIGHT_T_END],
  );

  const applyFrame = useCallback(
    (t: number) => {
      currentTRef.current = t;
      const stage = stageRef.current;
      const W = stage?.clientWidth || window.innerWidth;
      const H = stage?.clientHeight || window.innerHeight;
      const mob = W <= 820;

      const states: Record<
        number,
        {
          o: number;
          sc: number;
          px: number;
          py: number;
          iw: number;
          ih: number;
        }
      > = {};

      for (const scene of scenes) {
        const el = layerRefs.current[scene.k];
        const ar = layerArRef.current[scene.k] ?? scene.defaultAr;
        const { iw, ih } = computeCoverFit(W, H, ar);
        const [o, sc, rawPx, rawPy] = sampleSceneKeyframes(scene.keys, t);
        const { panX, panY } = clampPan(rawPx, rawPy, iw, ih, sc, W, H);
        states[scene.k] = { o, sc, px: panX, py: panY, iw, ih };
        if (el) {
          el.style.setProperty("--iw", `${Math.ceil(iw)}px`);
          el.style.setProperty("--ih", `${Math.ceil(ih)}px`);
          el.style.opacity = o.toFixed(3);
          el.style.transform = `translate3d(${(panX * W).toFixed(1)}px, ${(panY * H).toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
          el.style.visibility = o > 0.002 ? "visible" : "hidden";
        }
      }

      // Hero fade + blur + upward drift
      const hk = clamp((t - 1.02) / 0.46, 0, 1);
      if (heroOverlayRef.current) {
        heroOverlayRef.current.style.opacity = (1 - hk).toFixed(3);
        heroOverlayRef.current.style.filter =
          hk > 0.01 ? `blur(${(8 * hk).toFixed(2)}px)` : "none";
        heroOverlayRef.current.style.transform = `translate3d(0, ${(-28 * hk).toFixed(1)}px, 0)`;
        heroOverlayRef.current.style.visibility =
          hk >= 0.995 ? "hidden" : "visible";
        heroOverlayRef.current.style.pointerEvents =
          hk > 0.45 ? "none" : "auto";
      }
      if (edgeScrimRef.current) {
        edgeScrimRef.current.style.opacity = (1 - hk * 0.4).toFixed(3);
      }

      // Chapter card visibility
      const showChapter = t >= 1.65 && t < 9.05;
      if (chapterBoxRef.current) {
        chapterBoxRef.current.dataset.show = showChapter ? "true" : "false";
      }

      // Scrubbed 24-hour timeline
      const showTl = t >= 2.45 && t < 9.05;
      if (timelineWrapRef.current) {
        timelineWrapRef.current.dataset.show = showTl ? "true" : "false";
      }
      const f = clamp((t - 2.55) / (8.95 - 2.55), 0, 1);
      if (timelineFillRef.current) {
        timelineFillRef.current.style.transform = `scaleX(${f.toFixed(4)})`;
      }
      if (timelineScrubRef.current) {
        timelineScrubRef.current.style.left = `${(f * 100).toFixed(2)}%`;
      }
      if (timelinePhaseRef.current) {
        const totalMins = 4 * 60 + Math.round(f * 17 * 60);
        const hh = String(Math.floor(totalMins / 60)).padStart(2, "0");
        const mm = String(totalMins % 60).padStart(2, "0");
        const phaseTxt =
          t < 4.2
            ? "SUBUH & TAHFIDZ"
            : t < 5.85
              ? "AKADEMIK TMI"
              : t < 7.5
                ? "ASRAMA & FASILITAS"
                : "EKSKUL & MUHADHOROH";
        timelinePhaseRef.current.textContent = `${hh}.${mm} WIB · ${phaseTxt}`;
      }

      // Pinned hotspots clamped safely inside viewport and clear of right rail
      const minY = mob ? 124 : 132;
      const maxY = mob ? H - 205 : H - 150;
      const rightSafeMargin = mob ? 12 : 210;
      hotspots.forEach((pin, idx) => {
        const el = hotspotRefs.current[idx];
        const st = states[pin.k];
        if (!el || !st) return;
        const tagHalfW = (el.offsetWidth || 120) / 2;
        const pos = mapHotspotToViewport({
          u: pin.u,
          v: pin.v,
          iw: st.iw,
          ih: st.ih,
          scale: st.sc,
          panX: st.px,
          panY: st.py,
          viewportW: W,
          viewportH: H,
          tagHalfW,
          rightSafeMargin,
          minY,
          maxY,
        });
        el.style.left = `${pos.x.toFixed(1)}px`;
        el.style.top = `${pos.y.toFixed(1)}px`;
        const isVisible = t >= pin.inTime && t < pin.outTime && st.o > 0.45;
        el.dataset.visible = isVisible ? "true" : "false";
      });

      // Closing Finale veil & hairline vertical light trace
      const veilK = clamp((t - 8.95) / 0.45, 0, 1);
      if (finaleVeilRef.current) {
        finaleVeilRef.current.style.opacity = veilK.toFixed(3);
      }
      const traceK = clamp((t - 9.35) / 0.6, 0, 1);
      if (traceRef.current) {
        traceRef.current.style.transform = `scaleY(${easeInOutQuad(traceK).toFixed(4)})`;
        traceRef.current.style.opacity =
          traceK > 0.01 ? Math.min(1, traceK * 2.5).toFixed(3) : "0";
      }

      // Discrete React state updates ONLY on integer boundary crossings
      const nextIdx = chapterMetas.findIndex((c) => t >= c.min && t < c.max);
      const resolvedIdx = nextIdx >= 0 ? nextIdx : chapterMetas.length - 1;
      setChapterIdx((prev) => (prev === resolvedIdx ? prev : resolvedIdx));

      const nextAtStart = t < 0.35;
      const nextAtEnd = t > 9.45;
      setNavBounds((prev) =>
        prev.atStart === nextAtStart && prev.atEnd === nextAtEnd
          ? prev
          : { atStart: nextAtStart, atEnd: nextAtEnd },
      );

      const nextFinale = t >= 9.15;
      setFinaleOn((prev) => (prev === nextFinale ? prev : nextFinale));
    },
    [scenes, hotspots, chapterMetas],
  );

  useMotionValueEvent(timeline, "change", applyFrame);

  useEffect(() => {
    applyFrame(timeline.get());
    const handleResize = () => applyFrame(currentTRef.current);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [applyFrame, timeline]);

  // Observe Zone 1 section directly via its own ref (zero DOM lookup race,
  // zero scroll listeners) so Navbar and FloatingPsbButton transition together.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    setZone1Intersecting(el.getBoundingClientRect().bottom > 76);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setZone1Intersecting(entry.boundingClientRect.bottom > 76);
        }
      },
      { rootMargin: "-76px 0px 0px 0px", threshold: 0 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      setZone1Intersecting(true);
    };
  }, [setZone1Intersecting]);

  const scrollToY = useCallback(
    (y: number) => {
      const clampedY = Math.max(0, Math.round(y));
      if (lenis) {
        lenis.scrollTo(clampedY, { duration: 1.05 });
      } else {
        window.scrollTo({ top: clampedY, behavior: "smooth" });
      }
    },
    [lenis],
  );

  const jumpToTimeline = useCallback(
    (targetT: number) => {
      const section = sectionRef.current;
      if (!section) return;
      const top = getDocumentTop(section);
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const y =
        top +
        (clamp(targetT, 0, FLIGHT_T_END) / FLIGHT_T_END) * (scrollable * 0.96);
      scrollToY(y);
    },
    [scrollToY],
  );

  const skipToZone2 = useCallback(() => {
    const target = document.getElementById("ringkasan-angka");
    if (!target) return;
    scrollToY(getDocumentTop(target) - 70);
  }, [scrollToY]);

  const activeMeta = chapterMetas[chapterIdx] ?? chapterMetas[0];
  const dashIdx =
    chapterIdx === 0
      ? 0
      : chapterIdx <= 2
        ? 1
        : chapterIdx === 3
          ? 2
          : chapterIdx === 4
            ? 3
            : 4;

  return (
    <section
      ref={sectionRef}
      id="campus-flight"
      aria-label="Beranda dan tur kampus 24 jam Pondok Pesantren Al-Muflihin"
      className="relative h-[380vh] bg-brand-deep text-white md:h-[580vh]"
    >
      <div
        ref={stageRef}
        id="flight-stage"
        className="sticky top-0 h-[100svh] w-full overflow-clip bg-brand-deep"
      >
        {/* 6 Photographic Layers */}
        {scenes.map((scene) => {
          const src = resolveImageSrc(scene.media);
          return (
            <div
              key={`${scene.k}-${scene.media.shotId}`}
              ref={(el) => {
                layerRefs.current[scene.k] = el;
              }}
              data-shot-id={scene.media.shotId}
              className={
                scene.k === 0
                  ? "visible absolute inset-0 origin-center opacity-100 will-change-transform"
                  : "invisible absolute inset-0 origin-center opacity-0 will-change-transform"
              }
            >
              {src ? (
                <div
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none"
                  style={{
                    width: "var(--iw, 100%)",
                    height: "var(--ih, 100%)",
                  }}
                >
                  <Image
                    src={src}
                    alt={scene.media.alt}
                    fill
                    priority={scene.k === 0}
                    fetchPriority={scene.k === 0 ? "high" : undefined}
                    loading={scene.k === 0 ? undefined : "eager"}
                    sizes="100vw"
                    style={
                      scene.media.objectPosition
                        ? { objectPosition: scene.media.objectPosition }
                        : undefined
                    }
                    className="object-cover"
                    onLoad={(event) => {
                      const img = event.currentTarget;
                      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                        layerArRef.current[scene.k] =
                          img.naturalWidth / img.naturalHeight;
                        applyFrame(currentTRef.current);
                      }
                    }}
                  />
                </div>
              ) : null}
            </div>
          );
        })}

        {/* Dormant Canvas Mount for Optional Future Drone/AI Transition MP4 Clips */}
        <canvas
          id="flight-video"
          className="pointer-events-none absolute inset-0 z-[2] h-full w-full opacity-0"
        />

        {/* Scoped Edge-Only Protective Legibility Scrims */}
        <div
          aria-hidden="true"
          className="zone1-scrim-vertical pointer-events-none absolute inset-0 z-[3]"
        />
        <div
          ref={edgeScrimRef}
          aria-hidden="true"
          className="zone1-scrim-edges pointer-events-none absolute inset-0 z-[3] transition-opacity duration-200"
        />
        <div
          ref={finaleVeilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4] bg-brand-deep/75 opacity-0"
        />
        <div
          ref={traceRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-28 right-3.5 bottom-24 z-[5] w-[2px] origin-bottom scale-y-0 bg-[#E8EFEA] opacity-0 md:right-[clamp(24px,5vw,72px)]"
        />

        {/* Stage HUD */}
        <div className="pointer-events-none absolute inset-0 z-[6]">
          {/* Hero Overlay */}
          <div
            ref={heroOverlayRef}
            className="pointer-events-auto absolute inset-0 flex items-end pt-24 pb-[122px] will-change-transform md:items-center md:pt-[72px] md:pb-16"
          >
            <Container>
              <div className="max-w-[640px]">
                <motion.p
                  dir="rtl"
                  lang="ar"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.75,
                    delay: 0.05,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                  className="text-left font-arabic text-xl leading-relaxed text-[#DCECE4] sm:text-2xl"
                >
                  {arabicGreeting}
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.85,
                    delay: 0.14,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                  className="mt-3.5 font-serif text-[2.1rem] font-medium tracking-[-0.025em] text-white leading-[1.1] sm:text-5xl lg:text-[4rem]"
                >
                  Generasi Shalih,
                  <br />
                  <span className="inline-block pb-1 italic leading-[1.15] text-[#DCECE4]">
                    Cerdas
                  </span>{" "}
                  &amp; Berprestasi
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.75,
                    delay: 0.22,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                  className="mt-4 max-w-[48ch] text-[15px] leading-[1.62] text-white/90 sm:text-lg"
                >
                  Pendidikan berasrama TMI 6 tahun bermanhaj Darunnajah dan
                  Gontor di Cirebon: ilmu agama, bahasa aktif, dan karakter
                  mandiri.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.75,
                    delay: 0.3,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                  className="mt-7 flex flex-wrap items-center gap-3"
                >
                  <ButtonLink
                    href="/psb"
                    variant="inverse"
                    size="lg"
                    className="group"
                  >
                    <span>Daftar Santri Baru</span>
                    <ArrowRight
                      size={18}
                      weight="regular"
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </ButtonLink>

                  <button
                    type="button"
                    onClick={() => jumpToTimeline(3.3)}
                    className="inline-flex min-h-12 items-center justify-center rounded-[6px] border border-white/65 bg-brand-deep/40 px-5 text-base font-medium whitespace-nowrap text-white backdrop-blur-[6px] transition-colors duration-150 hover:border-white hover:bg-white/15 active:scale-[0.98]"
                  >
                    Mulai Tur Kampus
                  </button>
                </motion.div>
              </div>
            </Container>
          </div>

          {/* Mobile Scene Indicator Pill */}
          <div
            aria-live="polite"
            className="absolute top-[86px] right-[18px] z-[8] inline-flex rounded-full border border-white/30 bg-brand-deep/80 px-3 py-1 font-mono text-[10.5px] tracking-[0.1em] text-white uppercase tabular-nums backdrop-blur-[6px] md:hidden"
          >
            {activeMeta.pill}
          </div>

          {/* Desktop Right Vertical Chapter Rail */}
          <aside
            aria-label="Navigasi babak tur kampus"
            className="pointer-events-auto absolute top-1/2 right-[clamp(24px,3.8vw,56px)] z-[8] hidden -translate-y-1/2 flex-col items-end gap-4 md:flex"
          >
            <div className="relative flex flex-col gap-3.5 pr-[18px] after:absolute after:top-1.5 after:right-[5px] after:bottom-1.5 after:w-px after:bg-white/35">
              {RAIL_STOPS.map((stop, idx) => {
                const isActive = activeMeta.railIdx === idx;
                return (
                  <button
                    key={stop.label}
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => jumpToTimeline(stop.t)}
                    className={`zone1-rail-shadow relative inline-flex items-center justify-end gap-3 py-1 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors ${
                      isActive ? "text-white" : "text-white/75 hover:text-white"
                    }`}
                  >
                    <span>{stop.label}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute -right-[18px] h-[11px] w-[11px] rounded-full border-[1.5px] transition-transform duration-200 ${
                        isActive
                          ? "scale-125 border-white bg-white"
                          : "border-white/70 bg-brand-deep/85"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="border-t border-white/25 pt-3 pr-[18px] text-right">
              <div className="zone1-rail-shadow font-serif text-xl leading-tight text-white tabular-nums">
                {activeMeta.statVal}
              </div>
              <div className="zone1-rail-shadow mt-0.5 font-mono text-[10px] tracking-[0.16em] text-white/85 uppercase">
                {activeMeta.statLab}
              </div>
            </div>
          </aside>

          {/* Coordinate-Pinned Architectural Hotspot Tags */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[7]"
          >
            {hotspots.map((pin, idx) => (
              <div
                key={`${pin.k}-${pin.label}`}
                ref={(el) => {
                  hotspotRefs.current[idx] = el;
                }}
                data-visible="false"
                className="zone1-hotspot invisible absolute flex -translate-x-1/2 -translate-y-full flex-col items-center opacity-0 transition-opacity duration-300"
              >
                <span className="rounded-[4px] border border-white/30 bg-brand-deep/80 px-2 py-1 font-mono text-[9px] font-medium tracking-[0.1em] whitespace-nowrap text-white backdrop-blur-[6px] md:px-2.5 md:py-1.5 md:text-[10.5px] md:tracking-[0.14em]">
                  {pin.label}
                </span>
                <i className="block w-px bg-white/85" />
                <b className="block h-1.5 w-1.5 rounded-full bg-white md:h-[7px] md:w-[7px]" />
              </div>
            ))}
          </div>

          {/* Bottom-Left Rolling WIB Clock & Chapter Summary */}
          <div
            ref={chapterBoxRef}
            data-show="false"
            aria-live="polite"
            className="absolute right-[18px] bottom-[122px] left-[18px] z-[8] translate-y-3 opacity-0 transition-all duration-300 data-[show=true]:translate-y-0 data-[show=true]:opacity-100 md:right-auto md:bottom-8 md:left-[clamp(24px,4vw,60px)] md:max-w-[410px]"
          >
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#DCECE4] uppercase tabular-nums">
              {activeMeta.clock}
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-medium tracking-[-0.015em] text-white leading-tight sm:text-3xl">
              {activeMeta.title}
            </h2>
            <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-white/85 md:line-clamp-none md:text-sm">
              {activeMeta.desc}
            </p>
          </div>

          {/* Bottom-Center Scrubbed 24-Hour Timeline (Desktop >= 1120px) */}
          <div
            ref={timelineWrapRef}
            data-show="false"
            aria-hidden="true"
            className="absolute bottom-8 left-1/2 z-[7] hidden w-[min(360px,32vw)] -translate-x-1/2 opacity-0 transition-opacity duration-300 data-[show=true]:opacity-100 xl:block"
          >
            <div
              ref={timelinePhaseRef}
              className="mb-2.5 text-center font-mono text-[10.5px] tracking-[0.14em] whitespace-nowrap text-white uppercase tabular-nums"
            >
              04.00 WIB · SUBUH &amp; TAHFIDZ
            </div>
            <div className="relative h-5">
              <div className="absolute inset-x-0 top-1.5 h-px bg-white/45" />
              <div
                ref={timelineFillRef}
                className="absolute top-[5.5px] left-0 h-[2px] w-full origin-left scale-x-0 bg-white"
              />
              <div
                ref={timelineScrubRef}
                className="absolute top-1.5 left-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
              />
            </div>
            <div className="mt-1 flex justify-between font-mono text-[10px] tracking-[0.08em] text-white/80 tabular-nums">
              <span>04:00</span>
              <span>07:00</span>
              <span>14:00</span>
              <span>21:00</span>
            </div>
          </div>

          {/* Progress Dashes */}
          <div
            aria-hidden="true"
            className="absolute bottom-[104px] left-1/2 z-[7] flex -translate-x-1/2 gap-1.5 md:bottom-3.5"
          >
            {[0, 1, 2, 3, 4].map((idx) => (
              <i
                key={idx}
                className={`block h-[2px] transition-all duration-300 ${
                  idx === dashIdx ? "w-8 bg-white" : "w-5 bg-white/35"
                }`}
              />
            ))}
          </div>

          {/* Bottom-Right Jump Controls & Escape Hatch (16px clear of Floating WA on desktop) */}
          <div className="pointer-events-auto absolute right-[18px] bottom-[52px] left-[18px] z-[9] flex items-center justify-between gap-2 md:right-24 md:bottom-12 md:left-auto md:justify-end">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={navBounds.atStart}
                aria-label="Babak tur sebelumnya"
                onClick={() => {
                  const prev = [...FLIGHT_MILESTONES]
                    .reverse()
                    .find((m) => m < currentTRef.current - 0.25);
                  jumpToTimeline(prev ?? 0);
                }}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-white/45 bg-brand-deep/60 text-white backdrop-blur-[6px] transition-colors hover:border-white hover:bg-white/15 active:scale-[0.96] disabled:cursor-default disabled:opacity-35"
              >
                <CaretLeft size={18} weight="regular" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={navBounds.atEnd}
                aria-label="Babak tur berikutnya"
                onClick={() => {
                  const next = FLIGHT_MILESTONES.find(
                    (m) => m > currentTRef.current + 0.25,
                  );
                  jumpToTimeline(next ?? 9.65);
                }}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-white/45 bg-brand-deep/60 text-white backdrop-blur-[6px] transition-colors hover:border-white hover:bg-white/15 active:scale-[0.96] disabled:cursor-default disabled:opacity-35"
              >
                <CaretRight size={18} weight="regular" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={skipToZone2}
              aria-label="Lewati tur kampus ke ringkasan beranda"
              className="inline-flex h-11 items-center gap-1.5 rounded-[6px] border border-white/45 bg-brand-deep/65 px-3.5 text-xs font-semibold whitespace-nowrap text-white backdrop-blur-[6px] transition-colors hover:border-white hover:bg-white hover:text-brand active:scale-[0.98]"
            >
              <span>Lewati Tur</span>
              <ArrowDown size={14} weight="regular" aria-hidden="true" />
            </button>
          </div>

          {/* Closing Finale Overlay */}
          <div
            ref={finaleOverlayRef}
            className={`absolute inset-0 z-[8] flex items-end pt-[72px] pb-[118px] md:items-center md:pb-[72px] ${
              finaleOn ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <Container>
              <div className="max-w-[640px]">
                <p
                  className={`font-mono text-xs tracking-[0.16em] text-[#DCECE4] uppercase transition-all duration-500 ${
                    finaleOn
                      ? "translate-y-0 opacity-100 blur-0"
                      : "translate-y-5 opacity-0 blur-[8px]"
                  }`}
                >
                  Sehari di Al-Muflihin · 04.00 hingga 21.00 WIB
                </p>
                <h2
                  className={`mt-3 font-serif text-3xl font-medium tracking-[-0.025em] text-white leading-[1.12] transition-all delay-75 duration-500 sm:text-5xl ${
                    finaleOn
                      ? "translate-y-0 opacity-100 blur-0"
                      : "translate-y-5 opacity-0 blur-[8px]"
                  }`}
                >
                  Pendidikan 24 Jam untuk Masa Depan Ananda
                </h2>
                <p
                  className={`mt-4 max-w-[50ch] text-base leading-[1.65] text-white/90 transition-all delay-150 duration-500 ${
                    finaleOn
                      ? "translate-y-0 opacity-100 blur-0"
                      : "translate-y-5 opacity-0 blur-[8px]"
                  }`}
                >
                  Dari halaqah Subuh di masjid hingga belajar malam terbimbing
                  di asrama, seluruh waktu santri terarah dalam bimbingan
                  musyrif dan dewan asatidz.
                </p>
                <div
                  className={`mt-6 flex flex-wrap gap-3 transition-all delay-200 duration-500 ${
                    finaleOn
                      ? "translate-y-0 opacity-100 blur-0"
                      : "translate-y-5 opacity-0 blur-[8px]"
                  }`}
                >
                  <ButtonLink
                    href="/psb"
                    variant="inverse"
                    size="lg"
                    className="group"
                  >
                    <span>Daftar PSB {academicYear}</span>
                    <ArrowRight
                      size={18}
                      weight="regular"
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </ButtonLink>
                  <button
                    type="button"
                    onClick={skipToZone2}
                    className="inline-flex min-h-12 items-center justify-center rounded-[6px] border border-white/65 bg-brand-deep/40 px-5 text-base font-medium whitespace-nowrap text-white backdrop-blur-[6px] transition-colors hover:border-white hover:bg-white/15 active:scale-[0.98]"
                  >
                    Lanjut ke Ringkasan
                  </button>
                </div>
              </div>
            </Container>
          </div>
        </div>
      </div>
    </section>
  );
}

function StaticReducedMotionHero({
  arabicGreeting,
  panoramaMedia,
  chapters,
}: CampusFlightHeroProps) {
  return (
    <section
      aria-labelledby="static-hero-heading"
      className="bg-canvas py-12 lg:py-20"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p
              dir="rtl"
              lang="ar"
              className="text-left font-arabic text-xl leading-relaxed text-brand sm:text-2xl"
            >
              {arabicGreeting}
            </p>
            <h1
              id="static-hero-heading"
              className="mt-4 font-serif text-4xl font-medium tracking-[-0.025em] text-ink leading-[1.15] sm:text-5xl"
            >
              Generasi Shalih,
              <br />
              <span className="inline-block pb-1 italic leading-[1.15] text-brand">
                Cerdas
              </span>{" "}
              &amp; Berprestasi
            </h1>
            <p className="mt-5 max-w-[48ch] text-base leading-[1.65] text-ink-muted sm:text-lg">
              Pendidikan berasrama TMI 6 tahun bermanhaj Darunnajah dan Gontor
              di Cirebon: ilmu agama, bahasa aktif, dan karakter mandiri.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/psb" variant="primary" size="lg">
                <span>Daftar Santri Baru</span>
                <ArrowRight size={18} weight="regular" aria-hidden="true" />
              </ButtonLink>
              <Link
                href="/profil"
                className="inline-flex min-h-12 items-center justify-center rounded-[6px] border border-border-strong bg-surface px-5 text-base font-medium text-ink transition-colors hover:border-brand hover:text-brand"
              >
                Jelajahi Profil
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <PlaceholderFrame
              shotId={panoramaMedia.shotId}
              aspectRatio={panoramaMedia.aspectRatio}
              subject={panoramaMedia.subject}
              src={panoramaMedia.imageUrl}
              objectPosition={panoramaMedia.objectPosition}
              aspectClass="aspect-[16/10]"
              priority
              variant="stage"
            />
          </div>
        </div>

        <div className="mt-16 space-y-8">
          {chapters.map((chapter) => (
            <article
              key={chapter.id}
              className="grid grid-cols-1 items-center gap-6 rounded-[8px] border border-border bg-surface p-6 lg:grid-cols-12 lg:gap-10"
            >
              <div className="lg:col-span-5">
                <Badge tone="brand">
                  {chapter.timeLabel} · Babak {chapter.sceneNumber}
                </Badge>
                <h2 className="mt-3 font-serif text-2xl font-medium text-ink">
                  {chapter.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
                  {chapter.description}
                </p>
                {chapter.hotspots && chapter.hotspots.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {chapter.hotspots.map((pin) => (
                      <Badge key={pin.label} tone="neutral">
                        {pin.label}
                      </Badge>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="lg:col-span-7">
                <PlaceholderFrame
                  shotId={chapter.media.shotId}
                  aspectRatio={chapter.media.aspectRatio}
                  subject={chapter.media.subject}
                  src={chapter.media.imageUrl}
                  objectPosition={chapter.media.objectPosition}
                  aspectClass="aspect-[4/3]"
                  variant="stage"
                />
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function CampusFlightHero(props: CampusFlightHeroProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <StaticReducedMotionHero {...props} />;
  }

  return <InteractiveCampusFlight {...props} />;
}
