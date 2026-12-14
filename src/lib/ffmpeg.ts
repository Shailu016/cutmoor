import { inputsWithoutRate, lacksRate, withSteadyRate } from "./steady-rate";
import { makeZip } from "./zip";
import { FFmpeg, type FFFSType } from "@ffmpeg/ffmpeg";
import { explainFailure, isUnsupportedDecodeError, unsupportedVideoMessage } from "./ffmpeg-errors";
import { extensionOf, mimeForName } from "./format";
import { EMPTY_INFO, parseMediaInfo, type MediaInfo } from "./media-info";

/**
 * One lazy ffmpeg instance for the whole tab. The core is ~32 MB, so it is
 * fetched only when the visitor actually runs a job. The singleton keeps the
 * second job fast, and subscribers let each tool listen without piling up
 * duplicate event handlers on the instance.
 */

let instance: FFmpeg | null = null;
let loading: Promise<FFmpeg> | null = null;
let jobsSinceLoad = 0;
let loadGeneration = 0;

interface PendingFFmpegLoad {
  generation: number;
  ffmpeg: FFmpeg | null;
  coreURLs: Set<string>;
  active: boolean;
  controller: AbortController;
  cancelled: Promise<never>;
  rejectCancellation: (reason?: unknown) => void;
}

let pendingLoad: PendingFFmpegLoad | null = null;
const coreBlobURLs = new Set<string>();
const terminatedWorkers = new WeakSet<FFmpeg>();

function terminateFFmpeg(ffmpeg: FFmpeg): void {
  if (terminatedWorkers.has(ffmpeg)) return;
  terminatedWorkers.add(ffmpeg);
  try {
    ffmpeg.terminate();
  } catch {
    // The worker may already be gone.
  }
}

function cancelled(): DOMException {
  return new DOMException("The job was cancelled.", "AbortError");
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw cancelled();
}

/**
 * Stop waiting for an operation without assuming that the browser (or a test
 * double) cooperates with AbortSignal. The underlying promise keeps its
 * handlers, so a late rejection is still consumed.
 */
function abortable<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const finish = (callback: () => void) => {
      if (settled) return;
      settled = true;
      signal.removeEventListener("abort", onAbort);
      callback();
    };
    const onAbort = () => finish(() => reject(cancelled()));
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (value) => finish(() => resolve(value)),
      (error) => finish(() => reject(error)),
    );
    if (signal.aborted) onAbort();
  });
}

function revokeCoreURL(url: string): void {
  coreBlobURLs.delete(url);
  try {
    URL.revokeObjectURL(url);
  } catch {
    // The browser may already have released it.
  }
}

function revokeCoreURLs(urls: Set<string>): void {
  for (const url of [...urls]) revokeCoreURL(url);
  urls.clear();
}

function cancelPendingLoad(state: PendingFFmpegLoad, reason: unknown): void {
  if (!state.active) return;
  state.active = false;
  state.controller.abort(reason);
  state.rejectCancellation(reason);
}

/**
 * The WebAssembly encoder keeps its memory between jobs and, after many different jobs in one tab, can fail
 * with "memory access out of bounds" on a perfectly good file (seen in the verification runs). Starting a fresh
 * instance every few jobs avoids that; the next job reloads the encoder from the browser cache in a second or two.
 */
export const MAX_JOBS_PER_INSTANCE = 4;

const logListeners = new Set<(message: string) => void>();
const progressListeners = new Set<(progress: number) => void>();

export function onFFmpegLog(listener: (message: string) => void): () => void {
  logListeners.add(listener);
  return () => logListeners.delete(listener);
}

export function onFFmpegProgress(listener: (progress: number) => void): () => void {
  progressListeners.add(listener);
  return () => progressListeners.delete(listener);
}

interface FFmpegEventScope {
  ffmpeg: FFmpeg | null;
  signal: AbortSignal;
  active: boolean;
  onLog?: (message: string) => void;
  onProgress?: (progress: number) => void;
}

/** The queued run whose lease currently owns the worker's events. */
let activeEventScope: FFmpegEventScope | null = null;

/**
 * Same origin by default. VITE_FFMPEG_BASE_URL moves the core to R2 or a CDN
 * for hosts with a per-file limit. Only the encoder is fetched from there;
 * the visitor's files still never leave the browser.
 */
export function ffmpegBaseUrl(): string {
  const configured = String(import.meta.env.VITE_FFMPEG_BASE_URL ?? "").trim().replace(/\/+$/, "");
  return configured || `${import.meta.env.BASE_URL}ffmpeg`;
}

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

/**
 * Fetch a core file and refuse to run it unless its SHA-256 matches the hash
 * pinned at build time. This keeps a CDN copy from being swapped underneath us.
 *
 * Fails closed: when the encoder comes from another origin, a missing pin or a
 * browser that cannot compute SHA-256 stops the load instead of skipping the
 * check. A same-origin copy is part of this deploy, so it needs no pin.
 */
export async function verifiedBlobURL(
  url: string,
  type: string,
  expected: string | undefined,
  { required, signal }: { required: boolean; signal?: AbortSignal },
): Promise<string> {
  if (required && !expected) {
    throw new Error("The video engine could not be verified, so it was not loaded. This is a problem with the site's build, not your file.");
  }
  if (required && !globalThis.crypto?.subtle) {
    throw new Error("This browser cannot verify the video engine before running it, so it was not loaded. Update your browser and try again.");
  }
  throwIfAborted(signal);
  const response = await fetch(url, { credentials: "omit", signal });
  if (!response.ok) throw new Error(`The video engine could not be downloaded (${response.status}). Check your connection and try again.`);
  const buffer = await response.arrayBuffer();
  if (expected && globalThis.crypto?.subtle) {
    const actual = toBase64(await crypto.subtle.digest("SHA-256", buffer));
    if (actual !== expected) throw new Error("The video engine failed its integrity check and was not loaded.");
  }
  // The load owner checks its generation before publishing this URL. If a
  // fetch implementation ignored the signal, that owner revokes the late URL.
  return URL.createObjectURL(new Blob([buffer], { type }));
}

/** True when the encoder is fetched from a different origin than the page (a CDN or R2). */
export function isRemoteBase(base: string, pageOrigin: string): boolean {
  try {
    return new URL(base, pageOrigin).origin !== pageOrigin;
  } catch {
    return true;
  }
}

async function load(signal: AbortSignal | undefined, scope: FFmpegEventScope): Promise<FFmpeg> {
  throwIfAborted(signal);
  if (instance) {
    scope.ffmpeg = instance;
    return instance;
  }
  if (loading) {
    const ffmpeg = await abortable(loading, signal);
    scope.ffmpeg = ffmpeg;
    return ffmpeg;
  }

  let rejectCancellation!: (reason?: unknown) => void;
  const cancellation = new Promise<never>((_, reject) => {
    rejectCancellation = reject;
  });
  // A failure before the first download starts can leave nothing racing this
  // promise. Keep that rejection observed even then.
  void cancellation.catch(() => undefined);

  const state: PendingFFmpegLoad = {
    generation: loadGeneration,
    ffmpeg: null,
    coreURLs: new Set<string>(),
    active: true,
    controller: new AbortController(),
    cancelled: cancellation,
    rejectCancellation,
  };
  pendingLoad = state;

  const onAbort = () => {
    if (pendingLoad === state) cancelPendingLoad(state, cancelled());
  };
  signal?.addEventListener("abort", onAbort, { once: true });

  const loadCoreURL = async (url: string, type: string, expected: string | undefined, required: boolean): Promise<string> => {
    const download = (async () => {
      const blobURL = await verifiedBlobURL(url, type, expected, { required, signal: state.controller.signal });
      // A reset or a sibling download failure can happen while this fetch is in flight.
      if (!state.active || state.generation !== loadGeneration) {
        revokeCoreURL(blobURL);
        throw cancelled();
      }
      state.coreURLs.add(blobURL);
      coreBlobURLs.add(blobURL);
      return blobURL;
    })();
    // fetch, response.arrayBuffer(), and crypto.subtle.digest() do not all
    // honour AbortSignal in every browser. Reset must still settle promptly.
    return Promise.race([download, state.cancelled]);
  };

  const promise = (async () => {
    let ffmpeg: FFmpeg | null = null;
    let committed = false;
    try {
      ffmpeg = new FFmpeg();
      state.ffmpeg = ffmpeg;
      scope.ffmpeg = ffmpeg;
      ffmpeg.on("log", ({ message }) => {
        for (const listener of logListeners) listener(message);
        const owner = activeEventScope;
        if (owner?.active && !owner.signal.aborted && owner.ffmpeg === ffmpeg) owner.onLog?.(message);
      });
      ffmpeg.on("progress", ({ progress }) => {
        const value = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
        for (const listener of progressListeners) listener(value);
        const owner = activeEventScope;
        if (owner?.active && !owner.signal.aborted && owner.ffmpeg === ffmpeg) owner.onProgress?.(value);
      });

      const base = ffmpegBaseUrl();
      const required = isRemoteBase(base, window.location.origin);
      const [coreURL, wasmURL] = await Promise.all([
        loadCoreURL(`${base}/ffmpeg-core.js`, "text/javascript", __FFMPEG_CORE_SHA256__?.js, required),
        loadCoreURL(`${base}/ffmpeg-core.wasm`, "application/wasm", __FFMPEG_CORE_SHA256__?.wasm, required),
      ]);
      if (!state.active || state.generation !== loadGeneration) throw cancelled();
      await Promise.race([ffmpeg.load({ coreURL, wasmURL }), state.cancelled]);
      if (!state.active || state.generation !== loadGeneration) throw cancelled();

      instance = ffmpeg;
      jobsSinceLoad = 0;
      committed = true;
      return ffmpeg;
    } catch (error) {
      if (state.active) cancelPendingLoad(state, error);
      throw error;
    } finally {
      if (!committed) {
        state.active = false;
        state.controller.abort(cancelled());
        revokeCoreURLs(state.coreURLs);
        if (ffmpeg) terminateFFmpeg(ffmpeg);
      }
    }
  })();

  loading = promise;
  try {
    return await abortable(promise, signal);
  } finally {
    signal?.removeEventListener("abort", onAbort);
    // An older, cancelled load must not clear a newer load's bookkeeping.
    if (loading === promise) loading = null;
    if (pendingLoad === state) pendingLoad = null;
  }
}

/** Real timings for one job, from performance.now(). */
export interface RunTimings {
  /** Time spent fetching and starting the encoder. Near zero once it is cached and running. */
  engineLoadMs: number;
  /** Time from handing the file to the encoder until the output is read back. */
  processMs: number;
}

export interface RunOptions {
  file: File;
  outputName: string;
  args: (inputName: string) => string[];
  onTimings?: (timings: RunTimings) => void;
  /** Receives logs only while this run owns the FFmpeg lease. */
  onLog?: (message: string) => void;
  /** Receives progress only while this run owns the FFmpeg lease. */
  onProgress?: (progress: number) => void;
  /** Cancels this job, including while it is waiting for another job's lease. */
  signal?: AbortSignal;
}

interface FFmpegRunEvents {
  onLog?: (message: string) => void;
  onProgress?: (progress: number) => void;
}

interface FFmpegLease {
  readonly signal: AbortSignal;
  release: () => void;
}

interface LeaseState {
  controller: AbortController;
  released: boolean;
  resolve: (lease: FFmpegLease) => void;
  reject: (error: unknown) => void;
  stopListening?: () => void;
}

/** Only one complete job may mount, execute, read, and clean up at a time. */
const leaseQueue: LeaseState[] = [];
let activeLease: LeaseState | null = null;

function pumpLeases(): void {
  while (!activeLease) {
    const state = leaseQueue.shift();
    if (!state) return;
    if (state.released) continue;
    activeLease = state;
    state.resolve({
      signal: state.controller.signal,
      release: () => {
        if (state.released) return;
        state.released = true;
        state.stopListening?.();
        if (activeLease === state) {
          activeLease = null;
          pumpLeases();
        }
      },
    });
  }
}

function acquireFFmpegLease(signal?: AbortSignal): Promise<FFmpegLease> {
  if (signal?.aborted) return Promise.reject(cancelled());
  return new Promise<FFmpegLease>((resolve, reject) => {
    const state: LeaseState = {
      controller: new AbortController(),
      released: false,
      resolve,
      reject,
    };
    const onAbort = () => {
      state.controller.abort(cancelled());
      // An active job observes this through the operations it awaits. A queued
      // job has no worker to wake, so remove and reject it immediately.
      if (activeLease === state) return;
      const index = leaseQueue.indexOf(state);
      if (index === -1) return;
      leaseQueue.splice(index, 1);
      state.released = true;
      state.stopListening?.();
      reject(cancelled());
    };
    state.stopListening = () => signal?.removeEventListener("abort", onAbort);
    signal?.addEventListener("abort", onAbort, { once: true });
    leaseQueue.push(state);
    pumpLeases();
  });
}

async function withFFmpegLease<T>(
  signal: AbortSignal | undefined,
  events: FFmpegRunEvents,
  work: (lease: FFmpegLease, scope: FFmpegEventScope) => Promise<T>,
): Promise<T> {
  const lease = await acquireFFmpegLease(signal);
  const scope: FFmpegEventScope = { ffmpeg: null, signal: lease.signal, active: true, ...events };
  activeEventScope = scope;
  try {
    return await work(lease, scope);
  } finally {
    scope.active = false;
    if (activeEventScope === scope) activeEventScope = null;
    lease.release();
  }
}

let mountsMade = 0;

/** A file name that is safe inside the encoder's file system, keeping the extension FFmpeg may use as a hint. */
export function inputFileName(base: string, sourceName: string): string {
  const extension = extensionOf(sourceName).slice(0, 12);
  return `${base}.${extension}`;
}

/**
 * Gives the encoder read access to the files without copying them. It reads each part as it needs it, so a file does
 * not have to fit in one block of browser memory, which fails at about 2 GB in Chrome and sooner on phones.
 */
async function mountInputs(ffmpeg: FFmpeg, inputs: Array<File | Blob>, names: string[], signal?: AbortSignal) {
  throwIfAborted(signal);
  mountsMade += 1;
  const folder = `/job-input-${mountsMade}`;
  await abortable(ffmpeg.createDir(folder), signal);
  throwIfAborted(signal);
  // A plain string: the package's Node build, used while prerendering, does not export this enum.
  await abortable(ffmpeg.mount("WORKERFS" as unknown as FFFSType, { blobs: names.map((name, index) => ({ name, data: inputs[index] })) }, folder), signal);
  return {
    paths: names.map((name) => `${folder}/${name}`),
    release: async () => {
      await ffmpeg.unmount(folder).catch(() => undefined);
      await ffmpeg.deleteDir(folder).catch(() => undefined);
    },
  };
}

/** Runs a command, but gives up at the first sign that the video cannot be decoded at all. */
async function execUnlessUndecodable(ffmpeg: FFmpeg, command: string[], recentLog: string[], signal?: AbortSignal): Promise<number> {
  let giveUp: (reason: Error) => void = () => undefined;
  const undecodable = new Promise<never>((_, reject) => {
    giveUp = reject;
  });
  const stopWatching = onFFmpegLog((message) => {
    if (!isUnsupportedDecodeError(message)) return;
    // The owning run discards this worker after the error; queued jobs are not
    // allowed to terminate each other through a global reset.
    giveUp(new Error(unsupportedVideoMessage(recentLog)));
  });
  try {
    throwIfAborted(signal);
    return await abortable(Promise.race([ffmpeg.exec(command), undecodable]), signal);
  } finally {
    stopWatching();
  }
}

/** Reads the header of any input that may state no frame rate, and steadies the command if one does not. See steady-rate.ts. */
async function steadied(ffmpeg: FFmpeg, command: string[], signal?: AbortSignal): Promise<string[]> {
  for (const input of inputsWithoutRate(command)) {
    const lines: string[] = [];
    const stop = onFFmpegLog((message) => lines.push(message));
    try {
      throwIfAborted(signal);
      await abortable(ffmpeg.exec(["-hide_banner", "-i", input]), signal);
    } finally {
      stop();
    }
    if (lacksRate(lines)) return withSteadyRate(command);
  }
  return command;
}

/** Discard only the worker owned by the currently leased job. */
function discardFFmpeg(ffmpeg: FFmpeg): void {
  if (pendingLoad?.ffmpeg === ffmpeg) cancelPendingLoad(pendingLoad, cancelled());
  if (instance === ffmpeg) {
    instance = null;
    jobsSinceLoad = 0;
    revokeCoreURLs(coreBlobURLs);
  }
  terminateFFmpeg(ffmpeg);
}

function countJobAndRecycle(ffmpeg: FFmpeg): void {
  jobsSinceLoad += 1;
  if (instance === ffmpeg && jobsSinceLoad >= MAX_JOBS_PER_INSTANCE) discardFFmpeg(ffmpeg);
}

export async function runFFmpeg({ file, outputName, args, onTimings, onLog, onProgress, signal }: RunOptions): Promise<Blob> {
  return withFFmpegLease(signal, { onLog, onProgress }, async (lease, scope) => {
    const loadStarted = performance.now();
    const ffmpeg = await load(lease.signal, scope);
    const engineLoadMs = performance.now() - loadStarted;
    const processStarted = performance.now();
    // Keep the encoder's last log lines so a failure can be explained in plain words.
    const recentLog: string[] = [];
    const stopCapture = onFFmpegLog((message) => {
      recentLog.push(message);
      if (recentLog.length > 40) recentLog.shift();
    });

    let release = async () => undefined as void;
    let failed = true;
    try {
      const mounted = await mountInputs(ffmpeg, [file], [inputFileName("input", file.name)], lease.signal);
      release = mounted.release;
      throwIfAborted(lease.signal);
      const command = await steadied(ffmpeg, args(mounted.paths[0]), lease.signal);
      recentLog.length = 0;
      const exitCode = await execUnlessUndecodable(ffmpeg, command, recentLog, lease.signal);
      if (exitCode !== 0) {
        throw new Error(
          explainFailure(recentLog) ??
            `The encoder exited with code ${exitCode}. Try a different input file or a lower resolution.`,
        );
      }
      throwIfAborted(lease.signal);
      const data = await abortable(ffmpeg.readFile(outputName), lease.signal);
      if (typeof data === "string") throw new Error("The encoder returned text instead of a media file.");
      throwIfAborted(lease.signal);
      onTimings?.({ engineLoadMs, processMs: performance.now() - processStarted });
      failed = false;
      return new Blob([data as unknown as BlobPart], { type: mimeForName(outputName) });
    } finally {
      stopCapture();
      if (failed || lease.signal.aborted) discardFFmpeg(ffmpeg);
      await release();
      await ffmpeg.deleteFile(outputName).catch(() => undefined);
      if (!failed && !lease.signal.aborted) countJobAndRecycle(ffmpeg);
    }
  });
}

export interface JobInputs {
  /** Paths the encoder reads the files from, in the order given. */
  names: string[];
  /** What the encoder reports about each file. All empty unless `probe` was asked for. */
  infos: MediaInfo[];
  /** Everything the encoder printed during the `inspect` pass. Empty without one. */
  inspected: string[];
}

export interface RunJobOptions {
  /** Every input file. The first is the main one; the rest are a second clip, a logo, an audio track, and so on. */
  inputs: Array<File | Blob>;
  /** File names to give each input. Defaults to `in<N>.<extension>`. Only the extension matters to the encoder. */
  inputNames?: string[];
  outputName: string;
  /** Read the streams of each input first (audio or not, length, frame rate) so the command can be built to match. */
  probe?: boolean;
  /** A first pass over the main file that writes nothing. What it prints is handed to `build` as `inspected`. */
  inspect?: (input: string) => string[];
  build: (inputs: JobInputs) => string[];
  /**
   * For commands that write many files (frames, tiles). Every file whose name matches is gathered into one ZIP,
   * which becomes the result; `outputName` is then only the name of that ZIP.
   */
  collect?: RegExp;
  onTimings?: (timings: RunTimings) => void;
  /** Receives logs only while this run owns the FFmpeg lease. */
  onLog?: (message: string) => void;
  /** Receives progress only while this run owns the FFmpeg lease. */
  onProgress?: (progress: number) => void;
  /** Cancels this job, including while it is waiting for another job's lease. */
  signal?: AbortSignal;
}

/**
 * Asks the encoder what a file contains (length, streams) without converting it. For files the browser itself
 * cannot read, such as WMA or AIFF in Chrome.
 */
export async function probeMedia(file: File, signal?: AbortSignal): Promise<MediaInfo> {
  return withFFmpegLease(signal, {}, async (lease, scope) => {
    const ffmpeg = await load(lease.signal, scope);
    let release = async () => undefined as void;
    const lines: string[] = [];
    const stop = onFFmpegLog((message) => lines.push(message));
    try {
      const mounted = await mountInputs(ffmpeg, [file], [inputFileName("probe", file.name)], lease.signal);
      release = mounted.release;
      // With no output FFmpeg exits non-zero after printing what it found; that is the normal result here.
      await abortable(ffmpeg.exec(["-hide_banner", "-i", mounted.paths[0]]), lease.signal);
      return parseMediaInfo(lines);
    } finally {
      stop();
      await release();
      if (!lease.signal.aborted) countJobAndRecycle(ffmpeg);
    }
  });
}

/**
 * Like runFFmpeg, for tools with more than one input. All files are written to the encoder's in-memory
 * folder, optionally probed, then the command is built from the real stream information and run.
 */
export async function runFFmpegJob({ inputs, inputNames, outputName, probe = false, inspect, build, collect, onTimings, onLog, onProgress, signal }: RunJobOptions): Promise<Blob> {
  return withFFmpegLease(signal, { onLog, onProgress }, async (lease, scope) => {
    const loadStarted = performance.now();
    const ffmpeg = await load(lease.signal, scope);
    const engineLoadMs = performance.now() - loadStarted;
    const fileNames = inputs.map((input, index) => inputNames?.[index] ?? inputFileName(`in${index}`, input instanceof File ? input.name : "x.bin"));
    const processStarted = performance.now();
    const recentLog: string[] = [];
    const stopCapture = onFFmpegLog((message) => {
      recentLog.push(message);
      if (recentLog.length > 60) recentLog.shift();
    });

    let release = async () => undefined as void;
    /** Files a `collect` job wrote, removed afterwards. */
    const written: string[] = [];
    let failed = true;
    try {
      const mounted = await mountInputs(ffmpeg, inputs, fileNames, lease.signal);
      release = mounted.release;
      const names = mounted.paths;
      const infos: MediaInfo[] = [];
      for (const name of names) {
        if (!probe) {
          infos.push({ ...EMPTY_INFO });
          continue;
        }
        const lines: string[] = [];
        const stopProbe = onFFmpegLog((message) => lines.push(message));
        try {
          throwIfAborted(lease.signal);
          // With no output FFmpeg exits non-zero after printing the stream list; that is the normal result here.
          await abortable(ffmpeg.exec(["-hide_banner", "-i", name]), lease.signal);
        } finally {
          stopProbe();
        }
        infos.push(parseMediaInfo(lines));
      }
      const inspected: string[] = [];
      if (inspect) {
        const stopInspect = onFFmpegLog((message) => inspected.push(message));
        try {
          throwIfAborted(lease.signal);
          const code = await execUnlessUndecodable(ffmpeg, inspect(names[0]), recentLog, lease.signal);
          if (code !== 0) throw new Error(explainFailure(recentLog) ?? "This file could not be read. Try a different input file.");
        } finally {
          stopInspect();
        }
      }
      throwIfAborted(lease.signal);
      const command = await steadied(ffmpeg, build({ names, infos, inspected }), lease.signal);
      recentLog.length = 0;
      const exitCode = await execUnlessUndecodable(ffmpeg, command, recentLog, lease.signal);
      if (exitCode !== 0) {
        throw new Error(
          explainFailure(recentLog) ?? `The encoder exited with code ${exitCode}. Try a different input file or a smaller one.`,
        );
      }
      throwIfAborted(lease.signal);
      let result: Blob;
      if (collect) {
        const found = (await abortable(ffmpeg.listDir("/"), lease.signal))
          .filter((node) => !node.isDir && collect.test(node.name))
          .map((node) => node.name)
          .sort();
        if (found.length === 0) throw new Error(explainFailure(recentLog) ?? "The encoder produced no files. Try a different input file.");
        const entries = [];
        for (const name of found) {
          written.push(name);
          const data = await abortable(ffmpeg.readFile(name), lease.signal);
          entries.push({ name, data: data as Uint8Array });
        }
        result = makeZip(entries);
      } else {
        const data = await abortable(ffmpeg.readFile(outputName), lease.signal);
        if (typeof data === "string") throw new Error("The encoder returned text instead of a media file.");
        result = new Blob([data as unknown as BlobPart], { type: mimeForName(outputName) });
      }
      throwIfAborted(lease.signal);
      onTimings?.({ engineLoadMs, processMs: performance.now() - processStarted });
      failed = false;
      return result;
    } finally {
      stopCapture();
      if (failed || lease.signal.aborted) discardFFmpeg(ffmpeg);
      await release();
      for (const name of [outputName, ...written]) await ffmpeg.deleteFile(name).catch(() => undefined);
      if (!failed && !lease.signal.aborted) countJobAndRecycle(ffmpeg);
    }
  });
}

/** Explicitly terminate the singleton and cancel its current load or lease. */
export function resetFFmpeg(): void {
  loadGeneration += 1;
  const state = pendingLoad;
  if (state) cancelPendingLoad(state, cancelled());

  // A reset is explicit and global. Hook cancellation never calls this: it
  // aborts only its own lease and lets the next queued job start cleanly.
  activeLease?.controller.abort(cancelled());

  for (const ffmpeg of new Set([instance, state?.ffmpeg])) {
    if (ffmpeg) terminateFFmpeg(ffmpeg);
  }

  revokeCoreURLs(coreBlobURLs);
  // The cancelled load's finally block must not revoke the same URLs twice.
  state?.coreURLs.clear();
  instance = null;
  pendingLoad = null;
  loading = null;
  jobsSinceLoad = 0;
}
