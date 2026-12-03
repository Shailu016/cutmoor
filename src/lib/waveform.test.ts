import { describe, expect, it } from "vitest";
import { peaksFromChannels } from "./waveform";

describe("peaksFromChannels", () => {
  it("takes the loudest sample of each bucket across channels", () => {
    const left = new Float32Array([0.1, -0.5, 0.2, 0.0]);
    const right = new Float32Array([0.0, 0.3, -0.9, 0.1]);
    expect(Array.from(peaksFromChannels([left, right], 2)).map((v) => +v.toFixed(2))).toEqual([0.5, 0.9]);
  });

  it("handles silence, empty input and clipping", () => {
    expect(Array.from(peaksFromChannels([new Float32Array(8)], 4))).toEqual([0, 0, 0, 0]);
    expect(peaksFromChannels([], 3)).toHaveLength(3);
    expect(peaksFromChannels([new Float32Array([2, -3])], 1)[0]).toBe(1);
  });
});
