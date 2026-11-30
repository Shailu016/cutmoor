import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RunJobOptions, RunOptions } from "../lib/ffmpeg";
import type { CustomJobContext, CustomJobOutput, MediaJob } from "./useMediaJob";
import { useMediaJob } from "./useMediaJob";

interface EncoderCall {
  options: RunOptions;
  resolve: (blob: Blob) => void;
  reject: (error: unknown) => void;
}

interface MultiEncoderCall {
  options: RunJobOptions;
  resolve: (blob: Blob) => void;
  reject: (error: unknown) => void;
}

const encoder = vi.hoisted(() => ({
  calls: [] as EncoderCall[],
  multiCalls: [] as MultiEncoderCall[],
  logs: [] as Array<(message: string) => void>,
  progress: [] as Array<(value: number) => void>,
  resets: 0,
}));

vi.mock("../lib/ffmpeg", () => ({
  onFFmpegLog: (listener: (message: string) => void) => {
    encoder.logs.push(listener);
    return () => {
      const index = encoder.logs.indexOf(listener);
      if (index !== -1) encoder.logs.splice(index, 1);
    };
  },
  onFFmpegProgress: (listener: (value: number) => void) => {
    encoder.progress.push(listener);
    return () => {
      const index = encoder.progress.indexOf(listener);
      if (index !== -1) encoder.progress.splice(index, 1);
    };
  },
  runFFmpeg: (options: RunOptions) =>
    new Promise<Blob>((resolve, reject) => {
      encoder.calls.push({ options, resolve, reject });
    }),
  runFFmpegJob: (options: RunJobOptions) =>
    new Promise<Blob>((resolve, reject) => {
      encoder.multiCalls.push({ options, resolve, reject });
    }),
  resetFFmpeg: () => {
    encoder.resets += 1;
  },
}));

vi.mock("../lib/media", () => ({
  readVideoMeta: async () => ({ duration: 6, width: 1280, height: 720, hasVideo: true }),
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (error: unknown) => void;
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((onDone, onFail) => {
    resolve = onDone;
    reject = onFail;
  });
  return { promise, resolve, reject };
}

let root: Root;
let container: HTMLDivElement;
let rootMounted: boolean;
let latest: MediaJob;
const createObjectURL = vi.fn(() => "blob:test");

function Probe() {
  latest = useMediaJob();
  return null;
}

const video = () => new File(["x"], "clip.mp4", { type: "video/mp4" });

async function mountJob(): Promise<void> {
  await act(async () => {
    root.render(createElement(Probe));
  });
  await act(async () => {
    await latest.selectFile(video());
  });
}

beforeEach(() => {
  encoder.calls = [];
  encoder.multiCalls = [];
  encoder.logs = [];
  encoder.progress = [];
  encoder.resets = 0;
  createObjectURL.mockClear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  rootMounted = true;
  Object.assign(URL, { createObjectURL, revokeObjectURL: () => undefined });
});

afterEach(async () => {
  if (rootMounted) await act(async () => root.unmount());
  container.remove();
});

describe("runCustom", () => {
  it("shows the status, progress and written bytes a custom job reports", async () => {
    await mountJob();
    const work = deferred<CustomJobOutput>();
    const captured: CustomJobContext[] = [];
    let running: Promise<void> = Promise.resolve();

    await act(async () => {
      running = latest.runCustom("out.mp4", (next) => {
        captured.push(next);
        return work.promise;
      });
    });
    expect(latest.phase).toBe("working");
    const context = captured[0];
    if (!context) throw new Error("the job did not receive a context");
    // A custom job measures itself; the encoder's own progress events are not wired up.
    expect(encoder.progress).toHaveLength(0);

    await act(async () => {
      context.setStatus("Compressing the picture…");
      context.setProgress(0.42);
      context.setOutputBytes(2048);
    });
    expect(latest.status).toBe("Compressing the picture…");
    expect(latest.progress).toBe(0.42);
    expect(latest.outputBytes).toBe(2048);

    await act(async () => {
      work.resolve({ blob: new Blob(["done"]) });
      await running;
    });
    expect(latest.phase).toBe("done");
    expect(latest.progress).toBe(1);
    expect(latest.status).toBeNull();
    expect(latest.result).toMatchObject({ name: "out.mp4", size: 4, engineLoadMs: 0 });
  });

  it("keeps the note a custom job returns", async () => {
    await mountJob();
    await act(async () => {
      await latest.runCustom("out.mp4", async () => ({
        blob: new Blob(["smaller"]),
        note: "This video was made without sound, as you chose.",
      }));
    });

    expect(latest.phase).toBe("done");
    expect(latest.result?.note).toBe("This video was made without sound, as you chose.");
  });

  it("releases a result's storage when it is replaced, and when it is cleared", async () => {
    await mountJob();
    const first = vi.fn();
    await act(async () => {
      await latest.runCustom("one.mp4", async () => ({ blob: new Blob(["one"]), release: first }));
    });
    expect(latest.phase).toBe("done");
    expect(first).not.toHaveBeenCalled();

    const second = vi.fn();
    await act(async () => {
      await latest.runCustom("two.mp4", async () => ({ blob: new Blob(["two"]), release: second }));
    });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).not.toHaveBeenCalled();

    await act(async () => {
      latest.clear();
    });
    expect(second).toHaveBeenCalledTimes(1);
    expect(latest.result).toBeNull();
  });

  it("cancel aborts the signal, returns to ready, and ignores late reports", async () => {
    await mountJob();
    const work = deferred<CustomJobOutput>();
    const captured: CustomJobContext[] = [];
    let running: Promise<void> = Promise.resolve();

    await act(async () => {
      running = latest.runCustom("out.mp4", (next) => {
        captured.push(next);
        return work.promise;
      });
    });
    const context = captured[0];
    if (!context) throw new Error("the job did not receive a context");
    await act(async () => {
      context.setProgress(0.5);
      context.setStatus("Halfway…");
      context.setOutputBytes(1024);
    });

    await act(async () => {
      latest.cancel();
    });
    expect(context.signal.aborted).toBe(true);
    expect(encoder.resets).toBe(0);
    expect(latest.phase).toBe("ready");
    expect(latest.wasCancelled).toBe(true);
    expect(latest.progress).toBe(0);
    expect(latest.status).toBeNull();
    expect(latest.outputBytes).toBe(0);

    await act(async () => {
      context?.setProgress(0.9);
      context?.setStatus("Too late");
      context?.setOutputBytes(4096);
    });
    expect(latest.progress).toBe(0);
    expect(latest.status).toBeNull();
    expect(latest.outputBytes).toBe(0);

    const release = vi.fn();
    await act(async () => {
      work.resolve({ blob: new Blob(["late"]), release });
      await running;
    });
    expect(release).toHaveBeenCalledTimes(1);
    expect(latest.phase).toBe("ready");
    expect(latest.result).toBeNull();
  });

  it("ignores a cancelled job that finishes after a new file was chosen", async () => {
    await mountJob();
    const work = deferred<CustomJobOutput>();
    let running!: Promise<void>;
    await act(async () => {
      running = latest.runCustom("old.mp4", () => work.promise);
    });
    await act(async () => {
      latest.cancel();
      await latest.selectFile(new File(["y"], "new.mp4", { type: "video/mp4" }));
    });

    const release = vi.fn();
    await act(async () => {
      work.resolve({ blob: new Blob(["late"]), release });
      await running;
    });
    expect(release).toHaveBeenCalledTimes(1);
    expect(latest.result).toBeNull();
    expect(latest.phase).toBe("ready");
  });

  it("turns errors into the sentences describeJobError gives", async () => {
    await mountJob();
    await act(async () => {
      await latest.runCustom("out.mp4", async () => {
        throw new Error("Cannot allocate memory for this video");
      });
    });
    expect(latest.phase).toBe("error");
    expect(latest.error).toBe(
      "This device ran out of memory or storage for this video. Close other tabs, free some space, or try a shorter video or a computer.",
    );

    await act(async () => {
      await latest.runCustom("out.mp4", async () => {
        throw new Error("The browser refused this file.");
      });
    });
    expect(latest.phase).toBe("error");
    expect(latest.error).toBe("The browser refused this file.");
    expect(encoder.resets).toBe(0);
  });
});

describe("run", () => {
  it("aborts only its own encoder run when cleared and ignores its late result", async () => {
    await mountJob();
    let running: Promise<void> = Promise.resolve();
    await act(async () => {
      running = latest.run("old.mp4", () => ["-i", "input.mp4", "old.mp4"]);
    });
    expect(latest.phase).toBe("working");

    const signal = encoder.calls[0].options.signal;
    await act(async () => latest.clear());
    expect(signal?.aborted).toBe(true);
    expect(encoder.resets).toBe(0);
    expect(latest.phase).toBe("idle");

    await act(async () => {
      encoder.calls[0].resolve(new Blob(["late"]));
      await running;
    });
    expect(latest.result).toBeNull();
    expect(latest.phase).toBe("idle");
  });

  it("uses scoped encoder log and progress callbacks instead of global broadcasts", async () => {
    await mountJob();
    let running: Promise<void> = Promise.resolve();

    await act(async () => {
      running = latest.run("out.mp4", () => ["-i", "input.mp4", "out.mp4"]);
    });
    expect(latest.phase).toBe("working");
    expect(encoder.logs).toHaveLength(0);
    expect(encoder.progress).toHaveLength(0);
    expect(encoder.calls[0].options.onLog).toEqual(expect.any(Function));
    expect(encoder.calls[0].options.onProgress).toEqual(expect.any(Function));

    await act(async () => {
      encoder.calls[0].options.onLog?.("Encoding frame");
      encoder.calls[0].options.onProgress?.(0.37);
    });
    expect(latest.logs).toContain("Encoding frame");
    expect(latest.progress).toBe(0.37);

    await act(async () => {
      encoder.calls[0].options.onTimings?.({ engineLoadMs: 12, processMs: 34 });
      encoder.calls[0].resolve(new Blob(["done"]));
      await running;
    });
    expect(latest.phase).toBe("done");
    expect(latest.result).toMatchObject({ name: "out.mp4", size: 4, engineLoadMs: 12, processMs: 34 });
  });

  it("selecting a new file aborts the old run and invalidates its result", async () => {
    await mountJob();
    let running!: Promise<void>;
    await act(async () => {
      running = latest.run("old.mp4", () => ["-i", "input.mp4", "old.mp4"]);
    });
    const signal = encoder.calls[0].options.signal;

    await act(async () => {
      await latest.selectFile(new File(["new"], "new.mp4", { type: "video/mp4" }));
    });
    expect(signal?.aborted).toBe(true);
    expect(encoder.resets).toBe(0);
    expect(latest.file?.name).toBe("new.mp4");
    expect(latest.phase).toBe("ready");

    await act(async () => {
      encoder.calls[0].resolve(new Blob(["late"]));
      await running;
    });
    expect(latest.result).toBeNull();
    expect(latest.phase).toBe("ready");
  });

  it("unmount aborts owned work without resetting FFmpeg or publishing a late result", async () => {
    await mountJob();
    let running!: Promise<void>;
    await act(async () => {
      running = latest.run("out.mp4", () => ["-i", "input.mp4", "out.mp4"]);
    });
    const signal = encoder.calls[0].options.signal;
    expect(createObjectURL).toHaveBeenCalledTimes(1);

    await act(async () => root.unmount());
    rootMounted = false;
    expect(signal?.aborted).toBe(true);
    expect(encoder.resets).toBe(0);

    await act(async () => {
      encoder.calls[0].resolve(new Blob(["late"]));
      await running;
    });
    expect(createObjectURL).toHaveBeenCalledTimes(1);
  });

  it("keeps two hooks isolated when one cancels", async () => {
    const jobs: MediaJob[] = [];
    function Pair() {
      const first = useMediaJob();
      const second = useMediaJob();
      jobs[0] = first;
      jobs[1] = second;
      return null;
    }

    await act(async () => root.render(createElement(Pair)));
    await act(async () => {
      await jobs[0].selectFile(video());
      await jobs[1].selectFile(video());
    });
    let firstRunning!: Promise<void>;
    let secondRunning!: Promise<void>;
    await act(async () => {
      firstRunning = jobs[0].run("first.mp4", () => ["-i", "input.mp4", "first.mp4"]);
      secondRunning = jobs[1].run("second.mp4", () => ["-i", "input.mp4", "second.mp4"]);
    });
    const firstSignal = encoder.calls[0].options.signal;
    const secondSignal = encoder.calls[1].options.signal;

    await act(async () => jobs[0].cancel());
    expect(firstSignal?.aborted).toBe(true);
    expect(secondSignal?.aborted).toBe(false);
    expect(encoder.resets).toBe(0);

    await act(async () => {
      encoder.calls[1].resolve(new Blob(["second"]));
      await secondRunning;
    });
    expect(jobs[1].phase).toBe("done");
    expect(jobs[1].result?.name).toBe("second.mp4");

    await act(async () => {
      encoder.calls[0].resolve(new Blob(["late first"]));
      await firstRunning;
    });
    expect(jobs[0].phase).toBe("ready");
    expect(jobs[0].result).toBeNull();
    expect(secondSignal?.aborted).toBe(false);
  });

  it("does not reset another hook's active run when one job fails", async () => {
    const jobs: MediaJob[] = [];
    function Pair() {
      const first = useMediaJob();
      const second = useMediaJob();
      jobs[0] = first;
      jobs[1] = second;
      return null;
    }

    await act(async () => root.render(createElement(Pair)));
    await act(async () => {
      await jobs[0].selectFile(video());
      await jobs[1].selectFile(video());
    });
    let firstRunning!: Promise<void>;
    let secondRunning!: Promise<void>;
    await act(async () => {
      firstRunning = jobs[0].run("first.mp4", () => ["-i", "input.mp4", "first.mp4"]);
      secondRunning = jobs[1].run("second.mp4", () => ["-i", "input.mp4", "second.mp4"]);
    });
    const secondSignal = encoder.calls[1].options.signal;

    await act(async () => {
      encoder.calls[0].reject(new Error("bad input"));
      await firstRunning;
    });
    expect(jobs[0].phase).toBe("error");
    expect(secondSignal?.aborted).toBe(false);
    expect(encoder.resets).toBe(0);

    await act(async () => {
      encoder.calls[1].resolve(new Blob(["second"]));
      await secondRunning;
    });
    expect(jobs[1].phase).toBe("done");
  });
});

describe("runMulti", () => {
  it("passes its inputs, probe option, and owned signal to the FFmpeg runner", async () => {
    await mountJob();
    const inputs = [latest.file!, new Blob(["logo"], { type: "image/png" })];
    let running!: Promise<void>;
    await act(async () => {
      running = latest.runMulti("multi.mp4", inputs, () => ["-i", "in0.mp4", "multi.mp4"], { probe: true });
    });
    const call = encoder.multiCalls[0];
    expect(call.options.inputs).toBe(inputs);
    expect(call.options.probe).toBe(true);
    expect(call.options.signal?.aborted).toBe(false);
    expect(call.options.onLog).toEqual(expect.any(Function));
    expect(call.options.onProgress).toEqual(expect.any(Function));
    expect(encoder.logs).toHaveLength(0);
    expect(encoder.progress).toHaveLength(0);

    await act(async () => {
      call.resolve(new Blob(["multi"]));
      await running;
    });
    expect(latest.phase).toBe("done");
    expect(latest.result).toMatchObject({ name: "multi.mp4", size: 5 });
    expect(encoder.resets).toBe(0);
  });

  it("cancels only its own multi-input run", async () => {
    await mountJob();
    let running!: Promise<void>;
    await act(async () => {
      running = latest.runMulti("multi.mp4", [latest.file!], () => ["-i", "in0.mp4", "multi.mp4"]);
    });
    const signal = encoder.multiCalls[0].options.signal;

    await act(async () => latest.cancel());
    expect(signal?.aborted).toBe(true);
    expect(encoder.resets).toBe(0);
    expect(latest.phase).toBe("ready");

    await act(async () => {
      encoder.multiCalls[0].resolve(new Blob(["late"]));
      await running;
    });
    expect(latest.result).toBeNull();
    expect(latest.phase).toBe("ready");
  });
});
