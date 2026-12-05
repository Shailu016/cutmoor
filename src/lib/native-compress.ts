import { NO_AUDIO_ROUTE_MESSAGE } from "./compress-engine";
import { runFFmpeg } from "./ffmpeg";
import { createOutputFileName, type CompressJob } from "./native-compress-core";
import type { CompressWorkerMessage } from "./native-compress.worker";
import type { ReverseJob } from "./native-reverse-core";

export interface NativeCompressOptions {
  file: File;
  videoKbps: number;
  audioKbps: number;
  /** Output height, or null to keep the source size. */
  height: number | null;
  audio: "native" | "copy" | "ffmpeg" | "none";
  audioChannels: number;
  durationSeconds: number;
  expectedBytes: number;
  signal: AbortSignal;
  onProgress: (value: number) => void;
  onStatus: (text: string) => void;
  onOutputBytes: (bytes: number) => void;
  /** Details for the encoder log, such as why the sound could not be converted. */
  onLog?: (message: string) => void;
}

export interface NativeCompressResult {
  blob: Blob;
  release: () => Promise<void>;
}

export function cancelled(): DOMException {
  return new DOMException("The job was cancelled.", "AbortError");
}

async function removeStored(name: string | null): Promise<void> {
  if (!name || typeof navigator === "undefined" || typeof navigator.storage?.getDirectory !== "function") return;
  const folder = await navigator.storage.getDirectory().catch(() => null);
  await folder?.removeEntry(name).catch(() => undefined);
}

/** Missing files and repeated release calls are both harmless; share one removal attempt per result. */
function removeStoredOnce(name: string | null): () => Promise<void> {
  let removal: Promise<void> | null = null;
  return () => (removal ??= removeStored(name));
}

/** Sound the browser cannot decode (AC3, DTS and others) goes through the FFmpeg engine, which reads only the audio. */
export async function convertAudioWithFFmpeg(options: Pick<NativeCompressOptions, "file" | "audioKbps" | "signal" | "onProgress" | "onLog">): Promise<Blob> {
  try {
    return await runFFmpeg({
      file: options.file,
      outputName: "cutmoor-audio.m4a",
      args: (input) => ["-i", input, "-map", "0:a:0", "-vn", "-c:a", "aac", "-ac", "2", "-b:a", `${options.audioKbps}k`, "-y", "cutmoor-audio.m4a"],
      onProgress: (value) => options.onProgress(value * 0.1),
      signal: options.signal,
    });
  } catch (error) {
    if (options.signal.aborted) throw cancelled();
    options.onLog?.(`Sound conversion failed: ${error instanceof Error ? error.message : String(error)}`);
    throw new Error(NO_AUDIO_ROUTE_MESSAGE);
  }
}

/** Compresses with the browser's own codecs in a worker, so the page stays responsive during long jobs. */
export async function compressNative(options: NativeCompressOptions): Promise<NativeCompressResult> {
  let convertedAudio: Blob | null = null;
  if (options.audio === "ffmpeg") {
    options.onStatus("Converting the sound…");
    convertedAudio = await convertAudioWithFFmpeg(options);
  }
  if (options.signal.aborted) throw cancelled();

  const job: CompressJob = {
    file: options.file,
    convertedAudio,
    videoKbps: options.videoKbps,
    audioKbps: options.audioKbps,
    height: options.height,
    audio: options.audio,
    audioChannels: options.audioChannels,
    durationSeconds: options.durationSeconds,
    expectedBytes: options.expectedBytes,
    outputName: createOutputFileName(),
  };

  return runInWorker(job, options);
}

export interface WorkerHandlers {
  signal: AbortSignal;
  onProgress: (value: number) => void;
  onStatus: (text: string) => void;
  onOutputBytes: (bytes: number) => void;
}

/** Runs one job in the video worker, and removes anything it stored if the job fails or is cancelled. */
export async function runInWorker(job: CompressJob | ReverseJob, options: WorkerHandlers): Promise<NativeCompressResult> {
  const worker = new Worker(new URL("./native-compress.worker.ts", import.meta.url), { type: "module" });
  const releaseJob = removeStoredOnce(job.outputName);
  try {
    return await new Promise<NativeCompressResult>((resolve, reject) => {
      const stop = () => reject(cancelled());
      options.signal.addEventListener("abort", stop, { once: true });
      worker.onerror = (event) => reject(new Error(event.message || "The video worker stopped unexpectedly."));
      worker.onmessage = (event: MessageEvent<CompressWorkerMessage>) => {
        const message = event.data;
        if (message.type === "progress") options.onProgress(message.value);
        else if (message.type === "status") options.onStatus(message.text);
        else if (message.type === "bytes") options.onOutputBytes(message.value);
        else if (message.type === "storage") {
          // Informational only: job.outputName was allocated on this thread before worker startup.
        }
        else if (message.type === "failed") reject(new Error(message.message));
        else {
          options.signal.removeEventListener("abort", stop);
          resolve({ blob: message.blob, release: removeStoredOnce(message.storageName) });
        }
      };
      worker.postMessage(job);
    });
  } catch (error) {
    worker.terminate();
    await releaseJob();
    throw error;
  } finally {
    worker.terminate();
  }
}
