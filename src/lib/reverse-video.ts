import { probeMedia, runFFmpegJob } from "./ffmpeg";
import { cancelled, convertAudioWithFFmpeg, runInWorker } from "./native-compress";
import { createOutputFileName } from "./native-compress-core";
import { buildReverseJoinArgs, buildReversePieceArgs, buildReverseSoundArgs, reversePieces, reversePieceSeconds } from "./video-edit-args";
import { inspectVideo, type VideoInspection } from "./video-inspect";

/** Reversing the sound still needs all of it at once in the fallback; this much is about 450 MB. */
const FALLBACK_SOUND_LIMIT_SECONDS = 20 * 60;

export interface ReverseOptions {
  file: File;
  signal: AbortSignal;
  onProgress: (value: number) => void;
  onStatus: (text: string) => void;
  onOutputBytes: (bytes: number) => void;
  onLog: (message: string) => void;
}

export interface ReverseResult {
  blob: Blob;
  release?: () => Promise<void>;
  note?: string;
}

/** True when the browser's own codecs can read this video and are worth trying. */
export function canReverseNatively(info: VideoInspection | null): info is VideoInspection {
  return Boolean(info && info.hasVideo && info.canDecodeVideo && !info.hdr && typeof VideoEncoder !== "undefined" && typeof Worker !== "undefined");
}

async function reverseNatively(options: ReverseOptions, info: VideoInspection): Promise<ReverseResult> {
  let convertedAudio: Blob | null = null;
  if (info.hasAudio && !info.canDecodeAudio) {
    options.onStatus("Converting the sound…");
    convertedAudio = await convertAudioWithFFmpeg({ ...options, audioKbps: 192, onProgress: () => undefined });
  }
  if (options.signal.aborted) throw cancelled();
  return runInWorker(
    { kind: "reverse", file: options.file, convertedAudio, durationSeconds: info.durationSeconds, outputName: createOutputFileName() },
    options,
  );
}

/** For files the browser cannot decode: the FFmpeg engine reverses short pieces and then joins them. */
async function reverseInPieces(options: ReverseOptions): Promise<ReverseResult> {
  const { file, signal } = options;
  options.onStatus("Reading the video…");
  const info = await probeMedia(file, signal);
  if (!info.hasVideo || !(info.duration > 0)) throw new Error("This file's video could not be read. Try converting it to MP4 first.");
  if (info.hasAudio && info.duration > FALLBACK_SOUND_LIMIT_SECONDS) {
    throw new Error("This browser cannot reverse a file of this type that is longer than 20 minutes. Cut a shorter part with the Trim tool, or try a current version of Chrome or Edge.");
  }
  const seconds = reversePieceSeconds(info.width || 1920, info.height || 1080, info.fps || 30);
  const pieces = reversePieces(info.duration, seconds);
  const done: Blob[] = [];
  let written = 0;
  for (const [index, piece] of pieces.entries()) {
    options.onStatus(`Reversing part ${index + 1} of ${pieces.length}…`);
    const blob = await runFFmpegJob({
      inputs: [file],
      outputName: "piece.mp4",
      build: ({ names }) => buildReversePieceArgs({ input: names[0], output: "piece.mp4", ...piece }),
      onLog: options.onLog,
      onProgress: (value) => options.onProgress(((index + value) / pieces.length) * 0.94),
      signal,
    });
    done.push(blob);
    written += blob.size;
    options.onOutputBytes(written);
  }

  let sound: Blob | null = null;
  if (info.hasAudio) {
    options.onStatus("Reversing the sound…");
    sound = await runFFmpegJob({ inputs: [file], outputName: "sound.m4a", build: ({ names }) => buildReverseSoundArgs({ input: names[0], output: "sound.m4a" }), onLog: options.onLog, signal });
  }
  options.onProgress(0.96);

  options.onStatus("Joining the parts…");
  // The list sits in the same folder as the pieces, so plain names are enough.
  const names = done.map((_, index) => `piece${String(index).padStart(5, "0")}.mp4`);
  const list = new Blob([names.map((name) => `file '${name}'\n`).join("")], { type: "text/plain" });
  const blob = await runFFmpegJob({
    inputs: [list, ...done, ...(sound ? [sound] : [])],
    inputNames: ["list.txt", ...names, ...(sound ? ["sound.m4a"] : [])],
    outputName: "reversed.mp4",
    build: ({ names: paths }) => buildReverseJoinArgs({ list: paths[0], sound: sound ? paths[paths.length - 1] : null, output: "reversed.mp4" }),
    onLog: options.onLog,
    signal,
  });
  return { blob };
}

/** Reverses a video of any length: the browser's own codecs first, the FFmpeg engine when they cannot do it. */
export async function reverseVideo(options: ReverseOptions): Promise<ReverseResult> {
  const info = await inspectVideo(options.file);
  if (options.signal.aborted) throw cancelled();
  if (canReverseNatively(info)) {
    try {
      return await reverseNatively(options, info);
    } catch (error) {
      if (options.signal.aborted) throw cancelled();
      options.onLog(`Fast method failed: ${error instanceof Error ? error.message : String(error)}`);
      options.onProgress(0);
    }
  }
  const result = await reverseInPieces(options);
  return { ...result, note: "Made with the slower built-in encoder, because this browser's own video codecs could not handle this file." };
}
