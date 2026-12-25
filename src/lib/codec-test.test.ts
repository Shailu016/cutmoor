import { afterEach, describe, expect, it, vi } from "vitest";
import { plays, records, SOUND_CODECS, VIDEO_CODECS } from "./codec-test";

const sound = (name: string) => SOUND_CODECS.find((item) => item.name === name)!;
const video = (name: string) => VIDEO_CODECS.find((item) => item.name === name)!;

/** What Chrome 159 and Firefox 162 really answered. Both play FLAC files. */
const chrome: Record<string, CanPlayTypeResult> = { "audio/flac": "probably", 'audio/flac; codecs="flac"': "" };
const firefox: Record<string, CanPlayTypeResult> = { "audio/flac": "maybe", 'audio/flac; codecs="flac"': "probably" };

describe("codec test", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ["Chrome", chrome],
    ["Firefox", firefox],
  ])("finds FLAC in %s, whichever way it is spelled there", (_, answers) => {
    expect(plays({ canPlayType: (type) => answers[type] ?? "" }, sound("FLAC").mime)).toBe("yes");
  });

  it("does not turn a maybe into a yes", () => {
    expect(plays({ canPlayType: () => "maybe" }, sound("FLAC").mime)).toBe("maybe");
    expect(plays({ canPlayType: () => "" }, sound("FLAC").mime)).toBe("no");
  });

  it("finds HEVC recording in Chrome, which only answers to the full name", () => {
    vi.stubGlobal("MediaRecorder", { isTypeSupported: (type: string) => /hvc1\.1\.6/.test(type) });
    expect(records(video("HEVC (H.265)").record)).toBe("yes");
    expect(records(video("HEVC 10-bit").record)).toBe("no");
  });

  it("asks about recording for every sound that a browser could save", () => {
    expect(SOUND_CODECS.filter((item) => !item.record).map((item) => item.name)).toEqual(["Dolby Digital Plus"]);
  });
});
