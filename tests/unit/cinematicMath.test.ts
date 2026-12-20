import { describe, expect, it } from "vitest";
import {
  clampPan,
  computeCoverFit,
  evaluateCoverCurve,
  mapHotspotToViewport,
  type SceneKeyframe,
  sampleSceneKeyframes,
} from "@/shared/motion/cinematicMath";

describe("cinematicMath", () => {
  it("computes cover-fit dimensions that always cover the viewport", () => {
    const desktopWide = computeCoverFit(1440, 900, 16 / 9);
    expect(desktopWide.ih).toBe(900);
    expect(desktopWide.iw).toBeCloseTo(1600, 2);

    const mobilePortrait = computeCoverFit(390, 844, 4 / 3);
    expect(mobilePortrait.ih).toBe(844);
    expect(mobilePortrait.iw).toBeGreaterThan(390);
  });

  it("clamps pan offsets so no background edge is ever exposed", () => {
    const { iw, ih } = computeCoverFit(1440, 900, 4 / 3);
    const clamped = clampPan(0.9, -0.9, iw, ih, 1.05, 1440, 900);
    const maxPx = (iw * 1.05 - 1440) / (2 * 1440);
    const maxPy = (ih * 1.05 - 900) / (2 * 900);
    expect(clamped.panX).toBeCloseTo(maxPx, 5);
    expect(clamped.panY).toBeCloseTo(-maxPy, 5);
  });

  it("keeps desktop hotspot coordinates clear of the right vertical rail", () => {
    const pos = mapHotspotToViewport({
      u: 0.96,
      v: 0.5,
      iw: 1440,
      ih: 1080,
      scale: 1.08,
      panX: 0,
      panY: 0,
      viewportW: 1440,
      viewportH: 900,
      tagHalfW: 95,
      rightSafeMargin: 210,
      minY: 132,
      maxY: 750,
    });
    expect(pos.x + 95).toBeLessThanOrEqual(1440 - 210);
    expect(pos.y).toBeGreaterThanOrEqual(132);
    expect(pos.y).toBeLessThanOrEqual(750);
  });

  it("interpolates scene keyframes and enforces boundary visibility", () => {
    const keys: SceneKeyframe[] = [
      [2.0, 0, 1.2, 0, 0],
      [3.0, 1, 1.0, 0, 0],
      [4.0, 0, 1.2, 0, 0],
    ];
    expect(sampleSceneKeyframes(keys, 1.0)[0]).toBe(0);
    expect(sampleSceneKeyframes(keys, 3.0)[0]).toBe(1);
    expect(sampleSceneKeyframes(keys, 5.0)[0]).toBe(0);
  });

  it("evaluates Blendy 970ms measured cover curve monotonically from 0 to 1", () => {
    expect(evaluateCoverCurve(0)).toBe(0);
    expect(evaluateCoverCurve(0.3)).toBeLessThan(0.1);
    expect(evaluateCoverCurve(0.62)).toBeGreaterThan(0.8);
    expect(evaluateCoverCurve(1)).toBe(1);
  });
});
