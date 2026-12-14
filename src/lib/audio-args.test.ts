import { describe, expect, it } from "vitest";
import {
  buildAudioConvertArgs,
  buildAudioCutArgs,
  buildAudioJoinArgs,
  buildAudioReverseArgs,
  buildAudioSpeedArgs,
  buildPitchArgs,
  buildPauseScanArgs,
  buildSilenceRemoveArgs,
  isAllSilence,
  parsePauses,
  buildVolumeArgs,
  decodedBytes,
  encodeArgs,
  estimateBytes,
  safeBitrate,
  tempoChain,
} from "./audio-args";

const filterOf = (args: string[]) => args[args.indexOf("-af") + 1];

describe("encodeArgs", () => {
  it("uses the right encoder for every format", () => {
    expect(encodeArgs("mp3", 192)).toEqual(["-c:a", "libmp3lame", "-b:a", "192k"]);
    expect(encodeArgs("m4a", 128)).toEqual(["-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart"]);
    expect(encodeArgs("wav")).toEqual(["-c:a", "pcm_s16le"]);
    expect(encodeArgs("flac")).toEqual(["-c:a", "flac", "-compression_level", "8"]);
    expect(encodeArgs("ogg", 160)).toEqual(["-c:a", "libvorbis", "-b:a", "160k"]);
  });

  it("can make mono", () => {
    expect(encodeArgs("mp3", 64, { mono: true }).slice(0, 2)).toEqual(["-ac", "1"]);
  });

  it("keeps bitrates in range", () => {
    expect(safeBitrate("mp3", 8)).toBe(32);
    expect(safeBitrate("mp3", 999)).toBe(320);
  });
});

describe("convert", () => {
  it("keeps only the first sound track and drops pictures", () => {
    const args = buildAudioConvertArgs({ input: "/in/a.wav", output: "out.mp3", format: "mp3", kbps: 192 });
    expect(args.slice(0, 7)).toEqual(["-hide_banner", "-i", "/in/a.wav", "-vn", "-map", "0:a:0", "-c:a"]);
    expect(args.at(-1)).toBe("out.mp3");
    expect(args).toContain("-y");
  });
});

describe("cut", () => {
  it("trims with a sample-accurate filter and resets the clock", () => {
    const args = buildAudioCutArgs({ input: "in.mp3", output: "o.mp3", format: "mp3", start: 1.5, end: 4 });
    expect(filterOf(args)).toBe("atrim=start=1.500:end=4.000,asetpts=PTS-STARTPTS");
  });

  it("places the fades inside the kept part", () => {
    const args = buildAudioCutArgs({ input: "in.mp3", output: "o.mp3", format: "mp3", start: 10, end: 20, fadeIn: 2, fadeOut: 3 });
    expect(filterOf(args)).toBe(
      "atrim=start=10.000:end=20.000,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=2.000,afade=t=out:st=7.000:d=3.000",
    );
  });

  it("never fades longer than the cut", () => {
    const args = buildAudioCutArgs({ input: "in.mp3", output: "o.mp3", format: "mp3", start: 0, end: 1, fadeOut: 5 });
    expect(filterOf(args)).toContain("afade=t=out:st=0.000:d=1.000");
  });
});

describe("volume", () => {
  it("adds a limiter only when boosting", () => {
    const up = buildVolumeArgs({ input: "a", output: "b.mp3", format: "mp3", mode: { kind: "gain", db: 6 } });
    expect(filterOf(up)).toMatch(/^volume=6dB,alimiter=/);
    const down = buildVolumeArgs({ input: "a", output: "b.mp3", format: "mp3", mode: { kind: "gain", db: -6 } });
    expect(filterOf(down)).toBe("volume=-6dB");
  });

  it("normalizes loudness and returns to 48 kHz", () => {
    const args = buildVolumeArgs({ input: "a", output: "b.mp3", format: "mp3", mode: { kind: "normalize", lufs: -14 } });
    expect(filterOf(args)).toBe("loudnorm=I=-14:TP=-1.5:LRA=11");
    expect(args.join(" ")).toContain("-ar 48000");
  });
});

describe("speed and pitch", () => {
  it("chains atempo stages beyond its 0.5 to 2 range", () => {
    expect(tempoChain(1)).toEqual([]);
    expect(tempoChain(1.5)).toEqual(["atempo=1.5"]);
    expect(tempoChain(4)).toEqual(["atempo=2.0", "atempo=2"]);
    expect(tempoChain(0.25)).toEqual(["atempo=0.5", "atempo=0.5"]);
    const product = tempoChain(3).reduce((total, stage) => total * Number(stage.split("=")[1]), 1);
    expect(product).toBeCloseTo(3, 5);
  });

  it("keeps pitch with atempo, or shifts it like tape", () => {
    expect(filterOf(buildAudioSpeedArgs({ input: "a", output: "b.mp3", format: "mp3", speed: 1.25, keepPitch: true }))).toBe("atempo=1.25");
    expect(filterOf(buildAudioSpeedArgs({ input: "a", output: "b.mp3", format: "mp3", speed: 2, keepPitch: false }))).toBe(
      "aresample=48000,asetrate=96000,aresample=48000",
    );
    expect(filterOf(buildAudioSpeedArgs({ input: "a", output: "b.mp3", format: "mp3", speed: 1, keepPitch: true }))).toBe("anull");
  });

  it("shifts pitch by semitones and keeps the length", () => {
    const filter = filterOf(buildPitchArgs({ input: "a", output: "b.mp3", format: "mp3", semitones: 12 }));
    expect(filter).toBe("aresample=48000,asetrate=96000,aresample=48000,atempo=0.5");
    expect(filterOf(buildPitchArgs({ input: "a", output: "b.mp3", format: "mp3", semitones: 0 }))).toBe("anull");
    const down = filterOf(buildPitchArgs({ input: "a", output: "b.mp3", format: "mp3", semitones: -3 }));
    expect(down).toMatch(/^aresample=48000,asetrate=40363,aresample=48000,atempo=1\.189/);
  });
});

describe("reverse and silence", () => {
  it("reverses", () => {
    expect(filterOf(buildAudioReverseArgs({ input: "a", output: "b.wav", format: "wav" }))).toBe("areverse");
  });

  it("finds the pauses in a first pass that writes nothing", () => {
    const args = buildPauseScanArgs({ input: "a", thresholdDb: -45, minSilence: 0.8 });
    expect(args.join(" ")).toContain("silencedetect=noise=-33dB:d=0.800 -f null -");
    expect(
      parsePauses(["[silencedetect @ 0x1] silence_start: -0.01", "size=N/A", "[silencedetect @ 0x1] silence_end: 1.5 | silence_duration: 1.51", "[silencedetect @ 0x1] silence_start: 9"]),
    ).toEqual([{ start: 0, end: 1.5 }, { start: 9, end: Infinity }]);
  });

  it("knows a recording with nothing in it", () => {
    expect(isAllSilence([{ start: 0, end: Infinity }])).toBe(true);
    expect(isAllSilence([{ start: 0, end: 8 }], 8)).toBe(true);
    expect(isAllSilence([{ start: 0, end: 2 }], 8)).toBe(false);
    expect(isAllSilence([{ start: 3, end: Infinity }], 8)).toBe(false);
    expect(isAllSilence([], 8)).toBe(false);
  });

  it("cuts only inside the pauses and leaves a breath on both sides", () => {
    const options = { input: "a", output: "b.mp3", format: "mp3", thresholdDb: -45, minSilence: 0.8, keep: 0.3, trimStart: true } as const;
    const filter = filterOf(buildSilenceRemoveArgs(options, [{ start: 2, end: 4 }, { start: 8, end: Infinity }]));
    expect(filter).toBe(
      "asetnsamples=n=256:p=0,aselect='not(if(lt(t,8.150),between(t,2.150,3.850),gte(t,8.150)))',asetpts=N/SR/TB,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.100",
    );
    // FFmpeg's own way of keeping part of a pause loses speech, so it must not come back.
    expect(filter).not.toContain("stop_silence");
    expect(filterOf(buildSilenceRemoveArgs({ ...options, trimStart: false }, []))).toBe("anull");
  });
});

describe("join", () => {
  it("normalizes every input and concatenates in order", () => {
    const args = buildAudioJoinArgs({ inputs: ["x.mp3", "y.wav", "z.m4a"], output: "j.mp3", format: "mp3" });
    expect(args.filter((value) => value === "-i")).toHaveLength(3);
    const graph = args[args.indexOf("-filter_complex") + 1];
    expect(graph).toContain("[0:a:0]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[a0]");
    expect(graph.endsWith("[a0][a1][a2]concat=n=3:v=0:a=1[out]")).toBe(true);
    expect(args.slice(args.indexOf("-map"), args.indexOf("-map") + 2)).toEqual(["-map", "[out]"]);
  });

  it("chains crossfades pairwise", () => {
    const graph = (() => {
      const args = buildAudioJoinArgs({ inputs: ["x", "y", "z"], output: "j.mp3", format: "mp3", crossfade: 2 });
      return args[args.indexOf("-filter_complex") + 1];
    })();
    expect(graph).toContain("[a0][a1]acrossfade=d=2.000:c1=tri:c2=tri[x1]");
    expect(graph).toContain("[x1][a2]acrossfade=d=2.000:c1=tri:c2=tri[out]");
  });
});

describe("estimates", () => {
  it("estimates lossy sizes from the bitrate", () => {
    expect(estimateBytes("mp3", 128, 60)).toBe(960000);
    expect(estimateBytes("flac", 128, 60)).toBeNull();
    expect(estimateBytes("wav", 0, 1)).toBe(192000);
    expect(estimateBytes("mp3", 128, 0)).toBeNull();
  });

  it("counts the memory reversing needs", () => {
    expect(decodedBytes(60)).toBe(23040000);
  });
});
