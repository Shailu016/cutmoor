import { describe, expect, it } from "vitest";
import { inputsWithoutRate, lacksRate, withSteadyRate } from "./steady-rate";

const trim = ["-i", "/job/in0.webm", "-c:v", "libx264", "-y", "out.mp4"];

describe("recordings without a frame rate", () => {
  it("asks only about WebM and MKV inputs of a video command that sets no rate", () => {
    expect(inputsWithoutRate(trim)).toEqual(["/job/in0.webm"]);
    expect(inputsWithoutRate(["-i", "in.mp4", "-y", "out.mp4"])).toEqual([]);
    expect(inputsWithoutRate(["-i", "in.webm", "-vn", "-y", "out.mp4"])).toEqual([]);
    expect(inputsWithoutRate(["-i", "in.webm", "-vn", "-y", "out.mp3"])).toEqual([]);
    expect(inputsWithoutRate(["-i", "in.webm", "-vsync", "0", "frame-%04d.png"])).toEqual([]);
    expect(inputsWithoutRate(["-i", "in.webm", "-c", "copy", "-y", "out.mkv"])).toEqual([]);
  });

  it("recognises a clock reported as a frame rate, and nothing else", () => {
    expect(lacksRate(["  Stream #0:0(eng): Video: vp9 (Profile 0), yuv420p(tv), 1280x720, SAR 1:1 DAR 16:9, 1k tbr, 1k tbn (default)"])).toBe(true);
    expect(lacksRate(["  Stream #0:0: Video: vp8, yuv420p, 1280x720, 29.97 fps, 1k tbr, 1k tbn"])).toBe(true);
    expect(lacksRate(["  Stream #0:0: Video: vp9, yuv420p, 1920x1080, 30 fps, 30 tbr, 1k tbn"])).toBe(false);
    expect(lacksRate(["  Stream #0:0: Video: h264, yuv420p, 1920x1080, 240 fps, 240 tbr, 15360 tbn"])).toBe(false);
    expect(lacksRate(["  Stream #0:1: Audio: opus, 48000 Hz, stereo, fltp"])).toBe(false);
  });

  it("adds the limit just before the output name", () => {
    expect(withSteadyRate(trim)).toEqual(["-i", "/job/in0.webm", "-c:v", "libx264", "-y", "-fpsmax", "60", "-vsync", "vfr", "out.mp4"]);
  });
});
