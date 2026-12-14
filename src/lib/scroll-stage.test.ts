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

  it("ends on a 9:16 crop inside the screen, with the strip below it", () => {
    const { clip, strip, seconds, megabytes, step } = frameAt(1, vw, vh);
    expect(clip.w / clip.h).toBeCloseTo(9 / 16, 3);
    expect(clip.x).toBeGreaterThanOrEqual(0);
    expect(clip.x + clip.w).toBeLessThanOrEqual(vw);
    expect(strip.y).toBeGreaterThanOrEqual(clip.y + clip.h);
    expect([seconds, megabytes, step]).toEqual([9, 16, 3]);
  });

  it("never jumps between two neighbouring scroll positions", () => {
    let last = frameAt(0, vw, vh).clip;
    for (let p = 0.002; p <= 1; p += 0.002) {
      const { clip } = frameAt(p, vw, vh);
      expect(Math.abs(clip.x - last.x) + Math.abs(clip.w - last.w)).toBeLessThan(vw * 0.12);
      last = clip;
    }
  });
});

describe("short phones", () => {
  it("leaves room under the strip for the step text", () => {
    for (const [width, height, text] of [[390, 664, 195], [375, 553, 125], [412, 839, 195], [360, 640, 195]]) {
      for (const progress of [0.25, 0.35, 0.5, 0.7, 0.9]) {
        const { strip } = frameAt(progress, width, height);
        expect(strip.y + strip.h + 30 + text).toBeLessThanOrEqual(height);
      }
    }
  });
});
