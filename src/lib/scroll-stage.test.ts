import { describe, expect, it } from "vitest";
import { frameAt } from "./scroll-stage";

const SCREENS: [string, number, number][] = [["desktop", 1440, 900], ["laptop", 1280, 640], ["phone", 390, 844], ["small phone", 320, 568]];

describe.each(SCREENS)("scroll stage on a %s", (_name, vw, vh) => {
  it("starts with the picture filling the screen", () => {
    const { clip, scene } = frameAt(0, vw, vh);
    expect(clip).toEqual({ x: 0, y: 0, w: vw, h: vh });
    expect(scene.x).toBeLessThanOrEqual(0);
    expect(scene.x + scene.w * scene.scale).toBeGreaterThanOrEqual(vw - 0.01);
  });

  it("ends on an upright crop: the whole screen on a phone, a 9:16 box with the strip below it on a desktop", () => {
    const { clip, strip, seconds, megabytes, step } = frameAt(1, vw, vh);
    if (vw <= 900) {
      expect(clip).toEqual({ x: 0, y: 0, w: vw, h: vh });
    } else {
      expect(clip.w / clip.h).toBeCloseTo(9 / 16, 3);
      expect(clip.x).toBeGreaterThanOrEqual(0);
      expect(clip.x + clip.w).toBeLessThanOrEqual(vw);
      expect(strip.y).toBeGreaterThanOrEqual(clip.y + clip.h);
    }
    expect([seconds, megabytes, step]).toEqual([9, 16, 3]);
  });

  it("never jumps between two neighbouring scroll positions", () => {
    let last = frameAt(0, vw, vh).clip;
    for (let p = 0.002; p <= 1; p += 0.002) {
      const { clip } = frameAt(p, vw, vh);
      expect(Math.abs(clip.x - last.x) + Math.abs(clip.w - last.w)).toBeLessThan(vw * 0.13);
      last = clip;
    }
  });
});

describe("phones", () => {
  it("keeps the picture covering the cropped screen, with no empty edge", () => {
    for (const [width, height] of [[390, 844], [375, 553], [320, 568], [768, 1024]]) {
      for (const progress of [0.38, 0.5, 0.7, 1]) {
        const { scene } = frameAt(progress, width, height);
        expect(scene.x).toBeLessThanOrEqual(0.01);
        expect(scene.y).toBeLessThanOrEqual(0.01);
        expect(scene.x + scene.w * scene.scale).toBeGreaterThanOrEqual(width - 0.01);
        expect(scene.y + scene.h * scene.scale).toBeGreaterThanOrEqual(height - 0.01);
      }
    }
  });

  it("opens the first step before the picture has shrunk, so no screen is empty", () => {
    expect(frameAt(0.07, 390, 844).step).toBe(0);
    expect(frameAt(0.07, 390, 844).clip.h).toBeGreaterThan(780);
  });
});
