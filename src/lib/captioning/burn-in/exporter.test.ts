// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The exporter is driven here with a fake mediabunny (the real encode is covered by
 * scripts/verify/burn-in.mjs in a browser). The fake records the `process` hook and lets each test
 * decide what the source file looks like.
 */
interface FakeTrack {
  isAudioTrack(): boolean;
  isVideoTrack(): boolean;
}
const h = vi.hoisted(() => ({
  firstTimestamp: 0,
  discarded: [] as { track: unknown; reason: string }[],
  utilized: [] as unknown[],
  hook: null as ((s: unknown) => unknown) | null,
  fontsGate: null as Promise<unknown> | null,
  fontOptions: [] as unknown[],
  planGate: null as Promise<unknown> | null,
  initGate: null as Promise<unknown> | null,
  initCalls: 0,
  cancelCalls: 0,
  sourceSamples: [] as Array<{ timestamp: number; draw: () => void }>,
  executeCalled: false,
  draws: [] as number[],
}));

vi.mock("mediabunny", () => {
  class Input {
    constructor(_: unknown) {}
    canRead() {
      return Promise.resolve(true);
    }
    getPrimaryVideoTrack() {
      return Promise.resolve({
        getCodec: () => Promise.resolve("avc"),
        canDecode: () => Promise.resolve(true),
        hasHighDynamicRange: () => Promise.resolve(false),
        getDisplayWidth: () => Promise.resolve(640),
        getDisplayHeight: () => Promise.resolve(360),
      });
    }
    getFirstTimestamp() {
      return Promise.resolve(h.firstTimestamp);
    }
    dispose() {}
  }
  class ConversionCanceledError extends Error {}
  const Conversion = {
    init: (opts: { video: { process: (s: unknown) => unknown } }) => {
      h.initCalls += 1;
      h.hook = opts.video.process;
      const create = () => ({
        isValid: true,
        discardedTracks: h.discarded,
        utilizedTracks: h.utilized,
        onProgress: null,
        execute: async () => {
          h.executeCalled = true;
          // Model Conversion's output timeline: it clamps the source start at zero before shifting frames.
          const shift = Math.max(h.firstTimestamp, 0);
          for (const source of h.sourceSamples) {
            opts.video.process({ ...source, timestamp: Math.max(0, source.timestamp - shift) });
          }
        },
        cancel: async () => {
          h.cancelCalls += 1;
        },
      });
      return h.initGate ? h.initGate.then(create) : Promise.resolve(create());
    },
  };
  class Passthrough {
    constructor(..._: unknown[]) {}
  }
  return {
    ALL_FORMATS: [],
    BlobSource: Passthrough,
    Mp4OutputFormat: Passthrough,
    Output: Passthrough,
    StreamTarget: Passthrough,
    Conversion,
    ConversionCanceledError,
    Input,
    canEncodeVideo: async () => true,
    getFirstEncodableVideoCodec: async () => "avc",
  };
});
vi.mock("./fonts", () => ({
  loadCaptionFonts: (options?: unknown) => {
    h.fontOptions.push(options);
    return h.fontsGate ?? Promise.resolve({ loaded: [], failed: [] });
  },
}));
vi.mock("./plan", async (orig) => {
  const real = await orig<typeof import("./plan")>();
  return { ...real, planOutput: (...a: Parameters<typeof real.planOutput>) => h.planGate ?? real.planOutput(...a) };
});
vi.mock("./renderer", () => ({
  createCaptionRenderer: () => ({
    draw: (ms: number) => {
      h.draws.push(ms);
      return null;
    },
  }),
}));

class FakeCanvas {
  constructor(public width: number, public height: number) {}
  getContext() {
    return {};
  }
}
vi.stubGlobal("VideoEncoder", class {});
vi.stubGlobal("VideoDecoder", class {});
vi.stubGlobal("VideoFrame", class {});
vi.stubGlobal("OffscreenCanvas", FakeCanvas);

import { CaptionError } from "../contracts";
import { createBurnInExporter } from "./exporter";
import { CAPTION_STYLES } from "./styles";

const track = (kind: "audio" | "video"): FakeTrack => ({ isAudioTrack: () => kind === "audio", isVideoTrack: () => kind === "video" });
const baseOptions = () => ({
  file: new Blob([new Uint8Array(4)]) as unknown as File,
  events: [{ id: "e", startMs: 1000, endMs: 2000, text: "hi", words: [{ text: "hi", startMs: 1000, endMs: 2000 }] }] as never,
  style: CAPTION_STYLES.clean,
});
const sample = (timestamp: number) => ({ timestamp, draw: () => {} });

beforeEach(() => {
  h.firstTimestamp = 0;
  h.discarded = [];
  h.utilized = [track("video"), track("audio")];
  h.hook = null;
  h.fontsGate = null;
  h.fontOptions = [];
  h.planGate = null;
  h.initGate = null;
  h.initCalls = 0;
  h.cancelCalls = 0;
  h.sourceSamples = [];
  h.executeCalled = false;
  h.draws = [];
});

describe("burn-in exporter", () => {
  it("waits for the chosen font and for the files that cover the real caption text before the first frame", async () => {
    const options = baseOptions();
    const lines = [[{ text: "café", startMs: 1000, endMs: 1500, confidence: 1, index: 0, windowIndex: 0 }, { text: "नमस्ते", startMs: 1500, endMs: 2000, confidence: 1, index: 1, windowIndex: 0 }]];
    await createBurnInExporter().export({
      ...options,
      style: { ...CAPTION_STYLES.clean, fontKey: "poppins" },
      events: [{ startMs: 1000, endMs: 2000, lines }] as never,
    });
    expect(h.fontOptions).toHaveLength(1);
    const asked = h.fontOptions[0] as { fontKey?: string; text?: string };
    expect(asked.fontKey).toBe("poppins");
    expect(asked.text).toContain("é");
    expect(asked.text).toContain("न");
  });

  it("asks only for the site font when the look has no font", async () => {
    await createBurnInExporter().export(baseOptions());
    expect((h.fontOptions[0] as { fontKey?: string }).fontKey).toBeUndefined();
  });

  it("finding 1: a source whose first timestamp is 1 s draws the event that starts at 1000 ms on its first frame", async () => {
    h.firstTimestamp = 1;
    h.sourceSamples = [sample(1), sample(1.5)];
    await createBurnInExporter().export(baseOptions());
    // The fake shifts source timestamps like Conversion does; the event remains on the source timeline.
    expect(h.draws).toEqual([1000, 1500]);
  });

  it("finding 1: a source starting at 0 is unchanged, and a negative conversion start is clamped to zero", async () => {
    h.sourceSamples = [sample(0.25)];
    await createBurnInExporter().export(baseOptions());
    h.firstTimestamp = -0.02;
    h.sourceSamples = [sample(0.25)];
    await createBurnInExporter().export(baseOptions());
    expect(h.draws).toEqual([250, 250]);
  });

  it("finding 2: aborting while the fonts load rejects with 'aborted' promptly", async () => {
    h.fontsGate = new Promise(() => {}); // never settles
    const controller = new AbortController();
    const run = createBurnInExporter().export({ ...baseOptions(), signal: controller.signal });
    const outcome = run.then(() => "resolved", (e: unknown) => e);
    await new Promise((r) => setTimeout(r, 20));
    controller.abort();
    const result = await Promise.race([outcome, new Promise((r) => setTimeout(() => r("still-pending"), 150))]);
    expect(result).toBeInstanceOf(CaptionError);
    expect((result as CaptionError).code).toBe("aborted");
  });

  it("finding 2: aborting while the encoder probes run (planOutput) rejects promptly too", async () => {
    h.planGate = new Promise(() => {});
    const controller = new AbortController();
    const outcome = createBurnInExporter()
      .export({ ...baseOptions(), signal: controller.signal })
      .then(() => "resolved", (e: unknown) => e);
    await new Promise((r) => setTimeout(r, 20));
    controller.abort();
    const result = await Promise.race([outcome, new Promise((r) => setTimeout(() => r("still-pending"), 150))]);
    expect((result as CaptionError).code).toBe("aborted");
  });

  it("finding 2: aborting during deferred Conversion.init cancels the conversion when it resolves late", async () => {
    let resolveInit!: () => void;
    h.initGate = new Promise<void>((resolve) => {
      resolveInit = resolve;
    });
    const controller = new AbortController();
    const outcome = createBurnInExporter()
      .export({ ...baseOptions(), signal: controller.signal })
      .then(() => "resolved", (error: unknown) => error);
    await vi.waitFor(() => expect(h.initCalls).toBe(1));

    controller.abort();
    const result = await Promise.race([outcome, new Promise((resolve) => setTimeout(() => resolve("still-pending"), 150))]);
    expect(result).toBeInstanceOf(CaptionError);
    expect((result as CaptionError).code).toBe("aborted");

    resolveInit();
    await vi.waitFor(() => expect(h.cancelCalls).toBe(1));
    expect(h.executeCalled).toBe(false);
  });

  it("finding 4: a usable main audio track plus one unusable extra track still exports", async () => {
    h.discarded = [{ track: track("audio"), reason: "undecodable_source_codec" }];
    const blob = await createBurnInExporter().export(baseOptions()).catch((e: unknown) => e);
    // Fails later only at writer.toBlob (the fake writes nothing); the point is it got past the audio check.
    expect(h.executeCalled).toBe(true);
    expect(blob).not.toMatchObject({ message: expect.stringContaining("would be silent") });
  });

  it("finding 4: when every audio track is lost the export is still refused", async () => {
    h.utilized = [track("video")];
    h.discarded = [{ track: track("audio"), reason: "undecodable_source_codec" }];
    await expect(createBurnInExporter().export(baseOptions())).rejects.toMatchObject({ code: "export", message: expect.stringContaining("silent") });
    expect(h.executeCalled).toBe(false);
  });
});
