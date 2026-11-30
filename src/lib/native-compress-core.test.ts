import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createOutputFileName, OUTPUT_FILE_PREFIX, runCompression, selectOutputFrameRate, type CompressJob } from "./native-compress-core";

const h = vi.hoisted(() => ({
  rotation: 90,
  flip: true,
  flipReads: 0,
  failFinalize: false,
  videoMetadata: [] as Array<{ rotation: number; flip: boolean; frameRate: number }>,
}));

/** The real browser encode is exercised by the app; these fakes expose the metadata and storage contract. */
vi.mock("mediabunny", () => {
  class Passthrough {
    constructor(..._args: unknown[]) {}
  }
  class Input {
    constructor(_options: unknown) {}
    getPrimaryVideoTrack() {
      return Promise.resolve({
        getDisplayWidth: () => Promise.resolve(1920),
        getDisplayHeight: () => Promise.resolve(1080),
        getRotation: () => Promise.resolve(h.rotation),
        getFlip: () => {
          h.flipReads += 1;
          return Promise.resolve(h.flip);
        },
        computePacketStats: () => Promise.resolve({ averagePacketRate: 24 }),
        getFirstTimestamp: () => Promise.resolve(0),
      });
    }
    getPrimaryAudioTrack() {
      return Promise.resolve(null);
    }
    dispose() {}
  }
  class Output {
    addVideoTrack(_source: unknown, metadata: { rotation: number; flip: boolean; frameRate: number }) {
      h.videoMetadata.push(metadata);
    }
    addAudioTrack() {}
    async start() {}
    async finalize() {
      if (h.failFinalize) throw new Error("finalize failed");
    }
    async cancel() {}
  }
  class VideoSampleSink {
    constructor(_track: unknown) {}
    async *samples(): AsyncGenerator<never> {}
  }
  return {
    ALL_FORMATS: [],
    BlobSource: Passthrough,
    EncodedAudioPacketSource: Passthrough,
    EncodedPacket: Passthrough,
    EncodedPacketSink: Passthrough,
    EncodedVideoPacketSource: Passthrough,
    Input,
    Mp4OutputFormat: Passthrough,
    Output,
    StreamTarget: Passthrough,
    VideoSampleSink,
  };
});

class FakeVideoEncoder {
  static isConfigSupported() {
    return Promise.resolve({ supported: true });
  }
  state = "unconfigured";
  encodeQueueSize = 0;
  configure(_config: VideoEncoderConfig) {
    this.state = "configured";
  }
  encode(_frame: VideoFrame, _options: VideoEncoderEncodeOptions) {}
  async flush() {
    this.state = "closed";
  }
  close() {
    this.state = "closed";
  }
}

const DISK_FROM_BYTES = 64 * 1024 * 1024;
const OTHER_TAB_FILE = `${OUTPUT_FILE_PREFIX}other-tab.mp4`;

function job(changes: Partial<CompressJob> = {}): CompressJob {
  return {
    file: new File(["video"], "clip.mp4", { type: "video/mp4" }),
    convertedAudio: null,
    videoKbps: 2000,
    audioKbps: 128,
    height: null,
    audio: "none",
    audioChannels: 0,
    durationSeconds: 12,
    expectedBytes: 1024,
    outputName: createOutputFileName(),
    ...changes,
  };
}

function events() {
  return {
    progress: vi.fn(),
    status: vi.fn(),
    outputBytes: vi.fn(),
    storageFile: vi.fn(),
  };
}

function fakeOpfs(options: { writable?: boolean; failOpen?: boolean; writableGate?: Promise<unknown>; contents?: string } = {}) {
  const files = new Set([OTHER_TAB_FILE]);
  const created: string[] = [];
  const removed: string[] = [];
  const aborted: string[] = [];
  const keys = vi.fn(() => {
    throw new Error("OPFS must not be enumerated during a job");
  });
  const getFileHandle = vi.fn(async (name: string) => {
    created.push(name);
    files.add(name);
    return {
      ...(options.writable === false
        ? {}
        : {
            createWritable: async () => {
              if (options.failOpen) throw new Error("open failed");
              await options.writableGate;
              return {
                write: async () => undefined,
                close: async () => undefined,
                abort: async () => {
                  aborted.push(name);
                },
              };
            },
          }),
      getFile: async () => new File([options.contents ?? ""], name, { type: "video/mp4" }),
    };
  });
  const removeEntry = vi.fn(async (name: string) => {
    removed.push(name);
    return files.delete(name);
  });
  const folder = { getFileHandle, removeEntry, keys };
  const getDirectory = vi.fn(async () => folder);
  return { files, created, removed, aborted, keys, getFileHandle, getDirectory };
}

function useOpfs(store: ReturnType<typeof fakeOpfs>) {
  vi.stubGlobal("navigator", {
    storage: {
      getDirectory: store.getDirectory,
      estimate: async () => ({ quota: 1024 ** 3, usage: 0 }),
    },
  });
}

beforeEach(() => {
  h.rotation = 90;
  h.flip = true;
  h.flipReads = 0;
  h.failFinalize = false;
  h.videoMetadata = [];
  vi.stubGlobal("VideoEncoder", FakeVideoEncoder);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("selectOutputFrameRate", () => {
  it.each([
    {
      name: "caps a 60 fps source at 30 fps at the 20-minute boundary",
      sourceFrameRate: 60,
      durationSeconds: 20 * 60,
      videoKbps: 2000,
      expected: 30,
    },
    {
      name: "caps a 60 fps source at 30 fps just below the full-frame-rate bitrate",
      sourceFrameRate: 60,
      durationSeconds: 12 * 60,
      videoKbps: 1499,
      expected: 30,
    },
    {
      name: "retains 60 fps at the 1500 kbps threshold for a short video",
      sourceFrameRate: 60,
      durationSeconds: 12 * 60,
      videoKbps: 1500,
      expected: 60,
    },
    {
      name: "retains 60 fps just below the 20-minute boundary",
      sourceFrameRate: 60,
      durationSeconds: 20 * 60 - 1,
      videoKbps: 1501,
      expected: 60,
    },
    {
      name: "does not increase a lower source frame rate",
      sourceFrameRate: 24,
      durationSeconds: 12 * 60,
      videoKbps: 2000,
      expected: 24,
    },
    {
      name: "does not exceed 60 fps for a higher source frame rate",
      sourceFrameRate: 120,
      durationSeconds: 12 * 60,
      videoKbps: 2000,
      expected: 60,
    },
  ])("$name", ({ sourceFrameRate, durationSeconds, videoKbps, expected }) => {
    expect(selectOutputFrameRate(sourceFrameRate, durationSeconds, videoKbps)).toBe(expected);
  });
});

describe("createOutputFileName", () => {
  it("uses crypto.randomUUID for collision-resistant per-job names", () => {
    const randomUUID = vi.fn()
      .mockReturnValueOnce("11111111-1111-4111-8111-111111111111")
      .mockReturnValueOnce("22222222-2222-4222-8222-222222222222");
    vi.stubGlobal("crypto", { randomUUID });

    const first = createOutputFileName();
    const second = createOutputFileName();

    expect(first).toBe(`${OUTPUT_FILE_PREFIX}11111111-1111-4111-8111-111111111111.mp4`);
    expect(second).toBe(`${OUTPUT_FILE_PREFIX}22222222-2222-4222-8222-222222222222.mp4`);
    expect(randomUUID).toHaveBeenCalledTimes(2);
  });

  it("falls back to a v4 UUID from crypto.getRandomValues", () => {
    const getRandomValues = vi.fn((bytes: Uint8Array) => {
      bytes.fill(0xab);
      return bytes;
    });
    vi.stubGlobal("crypto", { getRandomValues });

    expect(createOutputFileName()).toBe(`${OUTPUT_FILE_PREFIX}abababab-abab-4bab-abab-abababababab.mp4`);
    expect(getRandomValues).toHaveBeenCalledOnce();
  });
});

describe("runCompression output selection and isolation", () => {
  it("keeps small results in memory without opening OPFS", async () => {
    const store = fakeOpfs();
    useOpfs(store);

    const result = await runCompression(job(), events());

    expect(result.storageName).toBeNull();
    expect(store.getDirectory).not.toHaveBeenCalled();
  });

  it("gives concurrent jobs distinct files without clearing another tab's output", async () => {
    const store = fakeOpfs();
    useOpfs(store);

    const [first, second] = await Promise.all([
      runCompression(job({ expectedBytes: DISK_FROM_BYTES }), events()),
      runCompression(job({ expectedBytes: DISK_FROM_BYTES }), events()),
    ]);

    expect(first.storageName).not.toBeNull();
    expect(second.storageName).not.toBeNull();
    expect(first.storageName).not.toBe(second.storageName);
    expect(first.storageName).toMatch(/^cutmoor-output-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.mp4$/);
    expect(new Set(store.created)).toEqual(new Set([first.storageName, second.storageName]));
    expect(new Set(store.removed)).toEqual(new Set(store.created));
    expect(store.keys).not.toHaveBeenCalled();
    expect(store.files).toEqual(new Set([OTHER_TAB_FILE]));
  });

  it("deletes the temporary OPFS file after taking an immutable Blob snapshot", async () => {
    const store = fakeOpfs({ contents: "encoded video" });
    useOpfs(store);

    const result = await runCompression(job({ expectedBytes: DISK_FROM_BYTES }), events());

    expect(result.storageName).not.toBeNull();
    expect(store.files.has(result.storageName as string)).toBe(false);
    expect(result.blob.size).toBe(new TextEncoder().encode("encoded video").length);
    expect(result.blob.type).toBe("video/mp4");
    expect(store.files.has(OTHER_TAB_FILE)).toBe(true);
  });

  it("announces the allocated output name before a deferred createWritable resolves", async () => {
    let open!: () => void;
    const writableGate = new Promise<void>((resolve) => {
      open = resolve;
    });
    const store = fakeOpfs({ writableGate });
    useOpfs(store);
    const input = job({ expectedBytes: DISK_FROM_BYTES });
    const callbacks = events();

    const running = runCompression(input, callbacks);
    expect(callbacks.storageFile).toHaveBeenCalledOnce();
    expect(callbacks.storageFile).toHaveBeenCalledWith(input.outputName);
    expect(store.getDirectory).toHaveBeenCalledOnce();
    await vi.waitFor(() => expect(store.getFileHandle).toHaveBeenCalledWith(input.outputName, { create: true }));
    expect(store.created).toEqual([input.outputName]);

    open();
    await running;
  });

  it.each([undefined, {}, { storage: {} }])("falls back to memory when OPFS is unavailable (%j)", async (navigatorValue) => {
    vi.stubGlobal("navigator", navigatorValue);

    const result = await runCompression(job({ expectedBytes: DISK_FROM_BYTES }), events());

    expect(result.storageName).toBeNull();
    expect(result.blob).toBeInstanceOf(Blob);
  });

  it("removes only its newly-created file and falls back to memory when writables are unsupported", async () => {
    const store = fakeOpfs({ writable: false });
    useOpfs(store);

    const result = await runCompression(job({ expectedBytes: DISK_FROM_BYTES }), events());

    expect(result.storageName).toBeNull();
    expect(store.removed).toEqual(store.created);
    expect(store.keys).not.toHaveBeenCalled();
    expect(store.files.has(OTHER_TAB_FILE)).toBe(true);
  });

  it("removes only its own file when opening the writable fails", async () => {
    const store = fakeOpfs({ failOpen: true });
    useOpfs(store);

    await expect(runCompression(job({ expectedBytes: DISK_FROM_BYTES }), events())).rejects.toThrow("open failed");

    expect(store.removed).toEqual(store.created);
    expect(store.keys).not.toHaveBeenCalled();
    expect(store.files.has(OTHER_TAB_FILE)).toBe(true);
  });

  it("cleans up its exact disk result when encoding fails", async () => {
    const store = fakeOpfs();
    useOpfs(store);
    h.failFinalize = true;

    await expect(runCompression(job({ expectedBytes: DISK_FROM_BYTES }), events())).rejects.toThrow("finalize failed");

    expect(store.removed).toEqual(store.created);
    expect(store.aborted).toEqual(store.created);
    expect(store.keys).not.toHaveBeenCalled();
    expect(store.files.has(OTHER_TAB_FILE)).toBe(true);
  });
});

describe("encodeVideo transform metadata", () => {
  it.each([
    { rotation: 90, flip: true },
    { rotation: 180, flip: false },
    { rotation: 270, flip: true },
  ])("preserves rotation $rotation and horizontal flip $flip", async ({ rotation, flip }) => {
    h.rotation = rotation;
    h.flip = flip;

    await runCompression(job(), events());

    expect(h.flipReads).toBe(1);
    expect(h.videoMetadata).toEqual([{ rotation, flip, frameRate: 24 }]);
  });
});
