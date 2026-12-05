import { describe, expect, it } from "vitest";
import { buildGifFilterArgs, buildGifMakerArgs, buildGifSpeedArgs, buildReverseGifArgs, concatList, turnFilters } from "./gif-more-args";

describe("GIF argument builders", () => {
  it("rebuilds the palette after the filters", () => {
    const args = buildGifFilterArgs("in.gif", "out.gif", ["hflip"]);
    const graph = args[args.indexOf("-filter_complex") + 1];
    expect(graph).toContain("[0:v]hflip,palettegen");
    expect(graph).toContain("[1:v]hflip[v]");
    expect(graph).not.toContain("split");
    expect(args.filter((arg) => arg === "-i")).toHaveLength(2);
    expect(args.at(-1)).toBe("out.gif");
  });

  it("combines a turn with a mirror and a flip", () => {
    expect(turnFilters("right", true, false)).toEqual(["transpose=1", "hflip"]);
    expect(turnFilters("half", false, false)).toEqual(["hflip", "vflip"]);
    expect(turnFilters("none", false, false)).toEqual([]);
  });

  it("never asks for more than 50 frames a second", () => {
    expect(buildGifSpeedArgs("a", "b", 4, 30).join(" ")).toContain("fps=50,palettegen");
  });

  it("makes a boomerang only when asked", () => {
    expect(buildReverseGifArgs("a", "b", true).join(" ")).toContain("concat=n=2");
    expect(buildReverseGifArgs("a", "b", false).join(" ")).not.toContain("concat");
  });

  it("plays a made GIF once when looping is off", () => {
    const args = buildGifMakerArgs("f%03d.png", "o.gif", 0.5, false);
    expect(args[args.indexOf("-loop") + 1]).toBe("-1");
    expect(args[args.indexOf("-framerate") + 1]).toBe("2");
  });

  it("lists each frame once with its time", () => {
    expect(concatList([0.1, 0.2], (i) => `${i}.png`)).toBe("file '0.png'\nduration 0.100\nfile '1.png'\nduration 0.200\n");
  });
});
