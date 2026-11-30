import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  type EventCallback = (event: { type: string; message: string; progress: number }) => void;
  type LoadConfig = { coreURL: string; wasmURL: string } | undefined;
  type FileData = Uint8Array | ArrayBuffer | string;

  const controls: {
    load: null | ((config?: LoadConfig) => boolean | Promise<boolean>);
    exec: null | ((args: string[]) => number | Promise<number>);
    readFile: null | ((path: string) => FileData | Promise<FileData>);
  } = { load: null, exec: null, readFile: null };

  class FakeFFmpeg {
    loaded = false;
    private readonly logCallbacks: EventCallback[] = [];
    private readonly progressCallbacks: EventCallback[] = [];

    on = vi.fn((event: "log" | "progress", callback: EventCallback) => {
      (event === "log" ? this.logCallbacks : this.progressCallbacks).push(callback);
    });
    load = vi.fn(async (config?: LoadConfig) => {
      const implementation = controls.load;
      controls.load = null;
      return implementation ? implementation(config) : true;
    });
    exec = vi.fn(async (args: string[]) => {
      const implementation = controls.exec;
      controls.exec = null;
      return implementation ? implementation(args) : 0;
    });
    readFile = vi.fn(async (path: string): Promise<FileData> => {
      const implementation = controls.readFile;
      controls.readFile = null;
      return implementation ? implementation(path) : new Uint8Array([1, 2, 3]).buffer;
    });
    createDir = vi.fn(async (_path: string) => true);
    mount = vi.fn(async (_type: unknown, _options: unknown, _path: string) => true);
    unmount = vi.fn(async (_path: string) => true);
    deleteDir = vi.fn(async (_path: string) => true);
    deleteFile = vi.fn(async (_path: string) => true);
    terminate = vi.fn();

    constructor() {
      instances.push(this);
    }

    emitLog(message: string): void {
      for (const callback of this.logCallbacks) callback({ type: "log", message, progress: 0 });
    }

    emitProgress(progress: number): void {
      for (const callback of this.progressCallbacks) callback({ type: "progress", message: "", progress });
    }
  }

  const instances: FakeFFmpeg[] = [];
  return { FakeFFmpeg, instances, controls };
});

vi.mock("@ffmpeg/ffmpeg", () => ({ FFmpeg: mocks.FakeFFmpeg }));

function deferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const JS_BODY = new TextEncoder().encode("js core");
const WASM_BODY = new TextEncoder().encode("wasm core");

function digestBytes(hash: string | undefined): ArrayBuffer {
  if (!hash) return new ArrayBuffer(32);
  const binary = atob(hash);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes.buffer;
}

function jobOptions(probe = false) {
  return {
    inputs: [new Blob(["input"], { type: "video/mp4" })],
    outputName: "output.mp4",
    probe,
    build: () => ["-i", "in0.bin", "output.mp4"],
  };
}

describe("ffmpeg lifecycle", () => {
  const fetchMock = vi.fn();
  const digestMock = vi.fn();
  const createObjectURL = vi.fn();
  const revokeObjectURL = vi.fn();
  let ffmpeg: typeof import("./ffmpeg") | undefined;

  beforeEach(async () => {
    vi.resetModules();
    mocks.instances.length = 0;
    mocks.controls.load = null;
    mocks.controls.exec = null;
    mocks.controls.readFile = null;
    let nextBlob = 0;
    createObjectURL.mockReset().mockImplementation(() => `blob:core-${++nextBlob}`);
    revokeObjectURL.mockReset();
    fetchMock.mockReset().mockImplementation(async (input: RequestInfo | URL) =>
      new Response(String(input).endsWith(".wasm") ? WASM_BODY : JS_BODY),
    );
    digestMock.mockReset().mockImplementation(async (_algorithm: AlgorithmIdentifier, data: ArrayBuffer) =>
      digestBytes(new Uint8Array(data)[0] === JS_BODY[0] ? __FFMPEG_CORE_SHA256__?.js : __FFMPEG_CORE_SHA256__?.wasm),
    );

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("crypto", { subtle: { digest: digestMock } });
    vi.stubGlobal(
      "URL",
      new Proxy(URL, {
        get(target, property) {
          if (property === "createObjectURL") return createObjectURL;
          if (property === "revokeObjectURL") return revokeObjectURL;
          return Reflect.get(target, property, target);
        },
      }),
    );
    ffmpeg = await import("./ffmpeg");
  });

  afterEach(() => {
    ffmpeg?.resetFFmpeg();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("keeps core URLs while loaded and revokes them on reset", async () => {
    await expect(ffmpeg!.runFFmpegJob(jobOptions())).resolves.toBeInstanceOf(Blob);
    const worker = mocks.instances[0];
    expect(createObjectURL).toHaveBeenCalledTimes(2);
    expect(revokeObjectURL).not.toHaveBeenCalled();

    ffmpeg!.resetFFmpeg();

    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledTimes(2);
    expect(revokeObjectURL.mock.calls.map(([url]) => url)).toEqual(
      expect.arrayContaining(["blob:core-1", "blob:core-2"]),
    );
  });

  it("revokes both core URLs when worker loading fails and allows a retry", async () => {
    mocks.controls.load = () => Promise.reject(new Error("worker load failed"));
    const job = ffmpeg!.runFFmpegJob(jobOptions());

    await expect(job).rejects.toThrow("worker load failed");

    expect(revokeObjectURL).toHaveBeenCalledTimes(2);
    expect(mocks.instances[0].terminate).toHaveBeenCalledOnce();
    await expect(ffmpeg!.runFFmpegJob(jobOptions())).resolves.toBeInstanceOf(Blob);
    expect(mocks.instances).toHaveLength(2);
  });

  it("revokes a late core URL when its sibling download fails", async () => {
    const wasmResponse = deferred<Response>();
    const signals: AbortSignal[] = [];
    fetchMock.mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.signal) signals.push(init.signal);
      return String(input).endsWith(".wasm") ? wasmResponse.promise : Promise.resolve(new Response("unavailable", { status: 503 }));
    });

    const job = ffmpeg!.runFFmpegJob(jobOptions());
    await expect(job).rejects.toThrow(/could not be downloaded/);
    expect(mocks.instances[0].load).not.toHaveBeenCalled();
    expect(signals).toHaveLength(2);
    expect(signals.every((signal) => signal.aborted)).toBe(true);

    wasmResponse.resolve(new Response(WASM_BODY));
    await vi.waitFor(() => expect(revokeObjectURL).toHaveBeenCalledWith("blob:core-1"));
    expect(revokeObjectURL).toHaveBeenCalledOnce();
  });

  it("rejects a reset promptly when fetch never settles", async () => {
    const signals: AbortSignal[] = [];
    fetchMock.mockImplementation((_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.signal) signals.push(init.signal);
      return new Promise<Response>(() => undefined);
    });

    const job = ffmpeg!.runFFmpegJob(jobOptions());
    const result = expect(job).rejects.toThrow(/cancelled/);
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    ffmpeg!.resetFFmpeg();
    await result;

    expect(signals).toHaveLength(2);
    expect(signals.every((signal) => signal.aborted)).toBe(true);
    expect(mocks.instances[0].load).not.toHaveBeenCalled();
    expect(mocks.instances[0].terminate).toHaveBeenCalledOnce();
  });

  it.each(["body", "hash"] as const)("rejects a reset promptly when the core %s never settles", async (stage) => {
    if (stage === "body") {
      fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
        if (String(input).endsWith(".wasm")) return new Response(WASM_BODY);
        return { ok: true, status: 200, arrayBuffer: () => new Promise<ArrayBuffer>(() => undefined) } as Response;
      });
    } else {
      digestMock.mockImplementation(() => new Promise<ArrayBuffer>(() => undefined));
    }

    const job = ffmpeg!.runFFmpegJob(jobOptions());
    const result = expect(job).rejects.toThrow(/cancelled/);
    await vi.waitFor(() => expect(stage === "body" ? fetchMock : digestMock).toHaveBeenCalled());

    ffmpeg!.resetFFmpeg();
    await result;

    expect(mocks.instances[0].load).not.toHaveBeenCalled();
  });

  it("does not let a cancelled load overwrite a newer singleton", async () => {
    const oldLoadStarted = deferred<void>();
    const oldLoad = deferred<boolean>();
    mocks.controls.load = () => {
      oldLoadStarted.resolve();
      return oldLoad.promise;
    };
    const oldJob = ffmpeg!.runFFmpegJob(jobOptions());
    const oldResult = expect(oldJob).rejects.toThrow(/cancelled/);
    await oldLoadStarted.promise;
    const oldWorker = mocks.instances[0];

    ffmpeg!.resetFFmpeg();
    expect(oldWorker.terminate).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalledTimes(2);

    await expect(ffmpeg!.runFFmpegJob(jobOptions())).resolves.toBeInstanceOf(Blob);
    const newWorker = mocks.instances[1];
    oldLoad.resolve(true);
    await oldResult;

    await ffmpeg!.runFFmpegJob(jobOptions());
    expect(mocks.instances).toHaveLength(2);
    expect(oldWorker.exec).not.toHaveBeenCalled();
    expect(newWorker.load).toHaveBeenCalledOnce();
    expect(newWorker.exec).toHaveBeenCalledTimes(2);
    expect(newWorker.terminate).not.toHaveBeenCalled();
  });

  it("serializes complete jobs and lets a cancelled owner yield to the next job", async () => {
    const firstExec = deferred<number>();
    mocks.controls.exec = () => firstExec.promise;
    const firstController = new AbortController();
    const first = ffmpeg!.runFFmpeg({
      file: new File(["first"], "first.mp4", { type: "video/mp4" }),
      outputName: "first.mp4",
      args: (input) => ["-i", input, "first.mp4"],
      signal: firstController.signal,
    });
    const firstResult = expect(first).rejects.toThrow(/cancelled/);
    await vi.waitFor(() => expect(mocks.instances[0]?.exec).toHaveBeenCalledOnce());
    const firstWorker = mocks.instances[0];

    const secondController = new AbortController();
    const second = ffmpeg!.runFFmpegJob({ ...jobOptions(), signal: secondController.signal });
    await Promise.resolve();
    expect(mocks.instances).toHaveLength(1);
    expect(firstWorker.exec).toHaveBeenCalledOnce();

    firstController.abort();
    await firstResult;
    await expect(second).resolves.toBeInstanceOf(Blob);

    expect(mocks.instances).toHaveLength(2);
    expect(firstWorker.terminate).toHaveBeenCalledOnce();
    expect(secondController.signal.aborted).toBe(false);
    expect(mocks.instances[1].terminate).not.toHaveBeenCalled();
    expect(mocks.instances[1].exec).toHaveBeenCalledOnce();
  });

  it("scopes log and progress callbacks to the run that currently owns the lease", async () => {
    const firstExec = deferred<number>();
    const secondExec = deferred<number>();
    mocks.controls.exec = () => firstExec.promise;
    const firstLog = vi.fn();
    const firstProgress = vi.fn();
    const secondLog = vi.fn();
    const secondProgress = vi.fn();
    const globalLog = vi.fn();
    const globalProgress = vi.fn();
    const stopGlobalLog = ffmpeg!.onFFmpegLog(globalLog);
    const stopGlobalProgress = ffmpeg!.onFFmpegProgress(globalProgress);

    const first = ffmpeg!.runFFmpeg({
      file: new File(["first"], "first.mp4", { type: "video/mp4" }),
      outputName: "first.mp4",
      args: (input) => ["-i", input, "first.mp4"],
      onLog: firstLog,
      onProgress: firstProgress,
    });
    await vi.waitFor(() => expect(mocks.instances[0]?.exec).toHaveBeenCalledOnce());
    const worker = mocks.instances[0];
    worker.exec.mockImplementation(() => secondExec.promise);

    const second = ffmpeg!.runFFmpegJob({
      ...jobOptions(),
      onLog: secondLog,
      onProgress: secondProgress,
    });
    await Promise.resolve();
    expect(worker.exec).toHaveBeenCalledOnce();

    worker.emitLog("first job");
    worker.emitProgress(0.2);
    expect(firstLog).toHaveBeenCalledExactlyOnceWith("first job");
    expect(firstProgress).toHaveBeenCalledExactlyOnceWith(0.2);
    expect(secondLog).not.toHaveBeenCalled();
    expect(secondProgress).not.toHaveBeenCalled();

    firstExec.resolve(0);
    await expect(first).resolves.toBeInstanceOf(Blob);
    await vi.waitFor(() => expect(worker.exec).toHaveBeenCalledTimes(2));
    worker.emitLog("second job");
    worker.emitProgress(0.7);
    expect(firstLog).toHaveBeenCalledTimes(1);
    expect(firstProgress).toHaveBeenCalledTimes(1);
    expect(secondLog).toHaveBeenCalledExactlyOnceWith("second job");
    expect(secondProgress).toHaveBeenCalledExactlyOnceWith(0.7);

    secondExec.resolve(0);
    await expect(second).resolves.toBeInstanceOf(Blob);
    worker.emitLog("after both leases");
    worker.emitProgress(0.9);
    expect(secondLog).toHaveBeenCalledTimes(1);
    expect(secondProgress).toHaveBeenCalledTimes(1);
    expect(globalLog).toHaveBeenCalledTimes(3);
    expect(globalProgress).toHaveBeenCalledTimes(3);

    stopGlobalLog();
    stopGlobalProgress();
  });

  it("lets a queued job continue after the active owner fails", async () => {
    mocks.controls.exec = () => Promise.reject(new Error("bad input"));
    const first = ffmpeg!.runFFmpegJob(jobOptions());
    const firstResult = expect(first).rejects.toThrow("bad input");
    const secondController = new AbortController();
    const second = ffmpeg!.runFFmpegJob({ ...jobOptions(), signal: secondController.signal });

    await firstResult;
    await expect(second).resolves.toBeInstanceOf(Blob);

    expect(mocks.instances).toHaveLength(2);
    expect(mocks.instances[0].terminate).toHaveBeenCalledOnce();
    expect(mocks.instances[1].terminate).not.toHaveBeenCalled();
    expect(secondController.signal.aborted).toBe(false);
  });

  it("rejects a queued cancellation without touching the active job", async () => {
    const activeExec = deferred<number>();
    mocks.controls.exec = () => activeExec.promise;
    const active = ffmpeg!.runFFmpegJob(jobOptions());
    await vi.waitFor(() => expect(mocks.instances[0]?.exec).toHaveBeenCalledOnce());
    const worker = mocks.instances[0];

    const controller = new AbortController();
    const queued = ffmpeg!.runFFmpegJob({ ...jobOptions(), signal: controller.signal });
    const queuedResult = expect(queued).rejects.toThrow(/cancelled/);
    controller.abort();
    await queuedResult;

    expect(worker.terminate).not.toHaveBeenCalled();
    activeExec.resolve(0);
    await expect(active).resolves.toBeInstanceOf(Blob);
    expect(worker.terminate).not.toHaveBeenCalled();
  });

  it("holds the lease through output reading and cleanup", async () => {
    const output = deferred<ArrayBuffer>();
    mocks.controls.readFile = () => output.promise;
    const first = ffmpeg!.runFFmpegJob(jobOptions());
    await vi.waitFor(() => expect(mocks.instances[0]?.readFile).toHaveBeenCalledOnce());
    const worker = mocks.instances[0];

    const second = ffmpeg!.runFFmpegJob(jobOptions());
    await Promise.resolve();
    expect(mocks.instances).toHaveLength(1);
    expect(worker.exec).toHaveBeenCalledOnce();

    output.resolve(new Uint8Array([1, 2, 3]).buffer);
    await expect(first).resolves.toBeInstanceOf(Blob);
    await expect(second).resolves.toBeInstanceOf(Blob);
    expect(mocks.instances).toHaveLength(1);
    expect(worker.exec).toHaveBeenCalledTimes(2);
  });

  it("removes probe log listeners when probing fails", async () => {
    mocks.controls.exec = () => Promise.reject(new Error("probe failed"));
    const job = ffmpeg!.runFFmpegJob(jobOptions(true));
    await expect(job).rejects.toThrow("probe failed");

    // A leaked probe listener would append this late message to its private lines array.
    const pushSpy = vi.spyOn(Array.prototype, "push");
    pushSpy.mockClear();
    mocks.instances[0].emitLog("late log after failed probe");
    const latePushes = pushSpy.mock.calls.length;
    pushSpy.mockRestore();

    expect(latePushes).toBe(0);
  });
});
