export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;
export const EASE_MONUMENT = [0.16, 1, 0.3, 1] as const;

export const DURATION_OPEN = 0.25;
export const DURATION_CLOSE = 0.15;
export const DURATION_REVEAL = 0.45;
export const DURATION_FOCAL = 0.65;
export const DURATION_SWAP = 0.15;

export const STAGGER_STEP = 0.04;
export const STAGGER_MAX = 0.3;

export const REVEAL_TRAVEL_Y = 8;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.15,
} as const;

export function getCappedStaggerDelay(index: number, step = STAGGER_STEP) {
  return Math.min(index * step, STAGGER_MAX);
}
