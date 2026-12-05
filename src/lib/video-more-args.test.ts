import { describe, expect, it } from "vitest";
import { buildFadeArgs, buildFreezeArgs, buildHideRegionArgs, buildSideBySideArgs, buildVideoTextArgs, buildVideoVolumeArgs, colourFilters, evenCropFilter } from "./video-more-args";

const graph = (args: string[]) => args[args.indexOf("-filter_complex") + 1];

describe("later video argument builders", () => {
  it("crops to even sides", () => {
    expect(evenCropFilter({ x: 3, y: 4, w: 101, h: 99 })).toBe("crop=100:98:3:4");
  });

  it("adds no colour filter when nothing changed", () => {
    expect(colourFilters(0, 100, 100, "none")).toEqual([]);
    expect(colourFilters(0, 100, 100, "mono")).toEqual(["hue=s=0"]);
  });

  it("keeps fades inside a short clip and leaves sound out when there is none", () => {
    const args = buildFadeArgs({ input: "a", output: "b", duration: 2, seconds: 5, fadeIn: true, fadeOut: true, color: "black", hasAudio: false });
    expect(args.join(" ")).toContain("fade=t=out:st=1:d=1");
    expect(args).toContain("-an");
  });

  it("limits only when the sound is made louder", () => {
    expect(buildVideoVolumeArgs("a", "b", 200, true).join(" ")).toContain("alimiter");
    expect(buildVideoVolumeArgs("a", "b", 50, true).join(" ")).not.toContain("alimiter");
  });

  it("shows text between two times, or to the end", () => {
    expect(graph(buildVideoTextArgs("a", "m", "o", { width: 100, place: "top", from: 1, to: 3 }))).toContain("between(t,1,3)");
    expect(graph(buildVideoTextArgs("a", "m", "o", { width: 100, place: "top", from: 1, to: 0 }))).toContain("gte(t,1)");
  });

  it("mixes sound only from clips that have it", () => {
    const base = { first: "a", second: "b", output: "o", layout: "side" as const, edge: 480, stopAtShorter: false };
    expect(graph(buildSideBySideArgs({ ...base, sound: "both", hasAudio: [true, true] }))).toContain("amix");
    expect(graph(buildSideBySideArgs({ ...base, sound: "both", hasAudio: [true, false] }))).not.toContain("amix");
    expect(buildSideBySideArgs({ ...base, sound: "second", hasAudio: [true, false] })).toContain("-an");
  });

  it("hides a region three ways", () => {
    const box = { x: 0, y: 0, w: 40, h: 40 };
    expect(buildHideRegionArgs("a", "o", box, "box").join(" ")).toContain("drawbox");
    expect(graph(buildHideRegionArgs("a", "o", box, "blur"))).toContain("boxblur=9");
    expect(graph(buildHideRegionArgs("a", "o", box, "pixel"))).toContain("neighbor");
  });

  it("freezes with silence only when there is sound", () => {
    expect(graph(buildFreezeArgs("a", "o", 1, 2, true))).toContain("apad=pad_dur=2");
    expect(graph(buildFreezeArgs("a", "o", 1, 2, false))).not.toContain("apad");
  });
});
