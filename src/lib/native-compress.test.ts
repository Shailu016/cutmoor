import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RunOptions } from "./ffmpeg";
import { OUTPUT_FILE_PREFIX, type CompressJob } from "./native-compress-core";
import { compressNative, type NativeCompressOptions } from "./native-compress";

const mocks = vi.hoisted(() => {
  const jobs: CompressJob[] = [];
  const instances: FakeWorker[] = [];

  class FakeWorker {
    onmessage: ((event: MessageEvent) => void) | null = null;
    onerror: ((event: ErrorEvent) => void) | null = null;
    postMessage = vi.fn((job: CompressJob) => {
      jobs.push(job);
    });
    terminate = vi.fn();

    constructor(_url: string | URL, _options?: WorkerOptions) {
      instances.push(this);
    }

    emit(data: unknown) {
      this.onmessage?.({ data } as MessageEvent);
    }
  }

  return {
    FakeWorker,
    jobs,
    instances,
    onFFmpegProgress: vi.fn(() => () => undefined),
    runFFmpeg: vi.fn<(options: RunOptions) => Promise<Blob>>(),
  };
});

vi.mock("./ffmpeg", () => ({
  onFFmpegProgress: mocks.onFFmpegProgress,
  runFFmpeg: mocks.runFFmpeg,
}));

const OTHER_TAB_FILE = `${OUTPUT_FILE_PREFIX}other-tab.mp4`;
const DISK_FROM_BYTES = 64 * 1024 * 1024;

function options(changes: Partial<NativeCompressOptions> = {}): NativeCompressOptions {
  return {
    file: new File(["video"], "clip.mp4", { type: "video/mp4" }),
    videoKbps: 2000,
    audioKbps: 128,
    height: null,
    audio: "none",
    audioChannels: 0,
    durationSeconds: 12,
    expectedBytes: 1024,
    signal: new AbortController().signal,
    onProgress: vi.fn(),
    onStatus: vi.fn(),
    onOutputBytes: vi.fn(),
    ...changes,
  };
}

function fakeOpfs() {
  const files = new Set([OTHER_TAB_FILE]);
  const removed: string[] = [];
  // Models a worker that has created its file but is still waiting for the writable to open.
  const writable = new Promise<never>(() => {});
  const createWritable = vi.fn(() => writable);
  const getFileHandle = vi.fn(async (name: string, _options?: { create: boolean }) => {
    files.add(name);
    return { createWritable };
  });
  const removeEntry = vi.fn(async (name: string) => {
    removed.push(name);
    return files.delete(name);
  });
  const folder = { getFileHandle, removeEntry };
  const getDirectory = vi.fn(async () => folder);
  return { files, removed, createWritable, getFileHandle, removeEntry, getDirectory };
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
  mocks.jobs.length = 0;
  mocks.instances.length = 0;
  mocks.onFFmpegProgress.mockClear();
  mocks.runFFmpeg.mockReset();
  vi.stubGlobal("Worker", mocks.FakeWorker);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("compressNative OPFS ownership", () => {
  it("passes scoped progress to FFmpeg audio conversion instead of subscribing globally", async () => {
    const controller = new AbortController();
    const onProgress = vi.fn();
    mocks.runFFmpeg.mockImplementation(async (options) => {
      options.onProgress?.(0.5);
      return new Blob(["audio"]);
    });

    const running = compressNative(options({ audio: "ffmpeg", signal: controller.signal, onProgress }));
    await vi.waitFor(() => expect(mocks.jobs).toHaveLength(1));

    expect(mocks.runFFmpeg).toHaveBeenCalledOnce();
    const ffmpegOptions = mocks.runFFmpeg.mock.calls[0][0];
    expect(ffmpegOptions.signal).toBe(controller.signal);
    expect(ffmpegOptions.onProgress).toEqual(expect.any(Function));
    expect(onProgress).toHaveBeenCalledWith(0.05);
    expect(mocks.onFFmpegProgress).not.toHaveBeenCalled();

    mocks.instances[0].emit({ type: "done", blob: new Blob(["encoded"]), storageName: null });
    await expect(running).resolves.toMatchObject({ blob: expect.any(Blob) });
  });

  it("allocates the output name on the main thread and includes it in the worker job", async () => {
    const running = compressNative(options());
    const job = mocks.jobs[0];

    expect(job.outputName).toMatch(/^cutmoor-output-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.mp4$/);
    mocks.instances[0].emit({ type: "done", blob: new Blob(["encoded"]), storageName: null });
    await expect(running).resolves.toMatchObject({ blob: expect.any(Blob) });
  });

  it("removes the known per-job file when cancelled during a deferred createWritable", async () => {
    const store = fakeOpfs();
    useOpfs(store);
    const controller = new AbortController();
    const running = compressNative(options({ expectedBytes: DISK_FROM_BYTES, signal: controller.signal }));
    const job = mocks.jobs[0];

    // Simulate the worker reaching createWritable without sending any later message to the main thread.
    const handle = await store.getFileHandle(job.outputName, { create: true });
    void handle.createWritable();
    expect(store.createWritable).toHaveBeenCalledOnce();

    controller.abort();
    await expect(running).rejects.toMatchObject({ name: "AbortError" });

    expect(store.removed).toEqual([job.outputName]);
    expect(store.files).toEqual(new Set([OTHER_TAB_FILE]));
    expect(mocks.instances[0].terminate).toHaveBeenCalled();
  });

  it("keeps release idempotent and never removes another tab's file", async () => {
    const store = fakeOpfs();
    useOpfs(store);
    const running = compressNative(options());
    const job = mocks.jobs[0];
    store.files.add(job.outputName);
    mocks.instances[0].emit({ type: "done", blob: new Blob(["encoded"]), storageName: job.outputName });

    const result = await running;
    await Promise.all([result.release(), result.release()]);

    expect(store.removeEntry).toHaveBeenCalledOnce();
    expect(store.removeEntry).toHaveBeenCalledWith(job.outputName);
    expect(store.files).toEqual(new Set([OTHER_TAB_FILE]));
  });

  it.each([undefined, {}, { storage: {} }])("makes release a no-op when OPFS is unavailable (%j)", async (navigatorValue) => {
    vi.stubGlobal("navigator", navigatorValue);
    const running = compressNative(options());
    const job = mocks.jobs[0];
    mocks.instances[0].emit({ type: "done", blob: new Blob(["encoded"]), storageName: job.outputName });

    const result = await running;
    await expect(result.release()).resolves.toBeUndefined();
  });
});
