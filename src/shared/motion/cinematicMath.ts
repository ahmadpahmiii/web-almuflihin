export const FLIGHT_T_END = 10;
export const FLIGHT_MILESTONES = [0, 1.95, 3.3, 4.95, 6.6, 8.25, 9.65] as const;

export type SceneKeyframe = readonly [
  t: number,
  opacity: number,
  scale: number,
  panX: number,
  panY: number,
];

export const BLENDY_COVER_CURVE: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.031, 0.006],
  [0.134, 0.012],
  [0.206, 0.023],
  [0.278, 0.047],
  [0.34, 0.07],
  [0.412, 0.105],
  [0.485, 0.158],
  [0.546, 0.246],
  [0.583, 0.55],
  [0.62, 0.825],
  [0.69, 0.9],
  [0.79, 0.94],
  [0.85, 0.956],
  [0.93, 0.975],
  [1, 1],
];

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function easeInOutQuad(x: number): number {
  return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
}

export function easeOutQuad(k: number): number {
  return 1 - (1 - k) * (1 - k);
}

export function sampleSceneKeyframes(
  keys: readonly SceneKeyframe[],
  t: number,
  tEnd = FLIGHT_T_END,
): [opacity: number, scale: number, panX: number, panY: number] {
  if (keys.length === 0) {
    return [0, 1, 0, 0];
  }
  const first = keys[0];
  if (t <= first[0]) {
    return [first[0] === 0 ? first[1] : 0, first[2], first[3], first[4]];
  }
  const last = keys[keys.length - 1];
  if (t >= last[0]) {
    return [last[0] >= tEnd ? last[1] : 0, last[2], last[3], last[4]];
  }
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const span = b[0] - a[0];
      const e = span > 0 ? easeInOutQuad((t - a[0]) / span) : 1;
      return [
        a[1] + (b[1] - a[1]) * e,
        a[2] + (b[2] - a[2]) * e,
        a[3] + (b[3] - a[3]) * e,
        a[4] + (b[4] - a[4]) * e,
      ];
    }
  }
  return [0, 1, 0, 0];
}

export function computeCoverFit(
  viewportW: number,
  viewportH: number,
  aspectRatio: number,
): { iw: number; ih: number } {
  const safeH = Math.max(1, viewportH);
  const safeAr = aspectRatio > 0 ? aspectRatio : 16 / 9;
  if (viewportW / safeH > safeAr) {
    return { iw: viewportW, ih: viewportW / safeAr };
  }
  return { iw: safeH * safeAr, ih: safeH };
}

export function clampPan(
  panX: number,
  panY: number,
  iw: number,
  ih: number,
  scale: number,
  viewportW: number,
  viewportH: number,
): { panX: number; panY: number } {
  const safeW = Math.max(1, viewportW);
  const safeH = Math.max(1, viewportH);
  const maxPx = Math.max(0, (iw * scale - safeW) / (2 * safeW));
  const maxPy = Math.max(0, (ih * scale - safeH) / (2 * safeH));
  return {
    panX: clamp(panX, -maxPx, maxPx),
    panY: clamp(panY, -maxPy, maxPy),
  };
}

export function mapHotspotToViewport(params: {
  u: number;
  v: number;
  iw: number;
  ih: number;
  scale: number;
  panX: number;
  panY: number;
  viewportW: number;
  viewportH: number;
  tagHalfW: number;
  rightSafeMargin: number;
  minY: number;
  maxY: number;
}): { x: number; y: number } {
  const {
    u,
    v,
    iw,
    ih,
    scale,
    panX,
    panY,
    viewportW,
    viewportH,
    tagHalfW,
    rightSafeMargin,
    minY,
    maxY,
  } = params;
  const x0 = (viewportW - iw) / 2 + u * iw;
  const y0 = (viewportH - ih) / 2 + v * ih;
  const rawX = viewportW / 2 + (x0 - viewportW / 2) * scale + panX * viewportW;
  const rawY = viewportH / 2 + (y0 - viewportH / 2) * scale + panY * viewportH;
  const minX = tagHalfW + 12;
  const maxX = Math.max(minX, viewportW - tagHalfW - rightSafeMargin);
  return {
    x: clamp(rawX, minX, maxX),
    y: clamp(rawY, minY, Math.max(minY, maxY)),
  };
}

export function evaluateCoverCurve(t: number): number {
  const clamped = clamp(t, 0, 1);
  for (let i = 1; i < BLENDY_COVER_CURVE.length; i++) {
    const [b, pb] = BLENDY_COVER_CURVE[i];
    if (clamped <= b) {
      const [a, pa] = BLENDY_COVER_CURVE[i - 1];
      const k = (clamped - a) / (b - a);
      const smooth = k * k * (3 - 2 * k);
      return pa + (pb - pa) * smooth;
    }
  }
  return 1;
}
