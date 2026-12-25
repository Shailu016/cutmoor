/**
 * Repairs files made by a browser's recorder. A recorder writes as it goes and cannot know how long the recording will
 * be, so the file often says nothing about its length and has no index: players show no time, and you cannot skip.
 *
 * The packets of picture and sound are copied one by one into a new file, exactly as they are, and the length and the
 * index are written at the end. Nothing is decoded or encoded, so no quality is lost and it takes seconds.
 */
import {
  BlobSource,
  EncodedAudioPacketSource,
  EncodedPacketSink,
  EncodedVideoPacketSource,
  Input,
  MATROSKA,
  MkvOutputFormat,
  MP4,
  Mp4OutputFormat,
  Output,
  StreamTarget,
  WEBM,
  WebMOutputFormat,
  type EncodedPacket,
  type InputAudioTrack,
  type InputVideoTrack,
  type StreamTargetChunk,
} from "mediabunny";
import { SparseBlobBuilder } from "./captioning/burn-in/blob-sink";

export type RecordingExtension = "webm" | "mkv" | "mp4";

export interface RecordingInfo {
  /** What the repaired file will be. A WebM may hold only a few codecs, so H.264 recordings become MKV. */
  extension: RecordingExtension;
  /** The length written in the file, or null when there is none. */
  storedSeconds: number | null;
  video: { codec: string; width: number; height: number } | null;
  audio: { codec: string; sampleRate: number; channels: number } | null;
}

export interface RecordingFix extends RecordingInfo {
  blob: Blob;
  /** The real length, from the last picture or sound in the file. */
  seconds: number;
  /** True when the file stopped in the middle, as after a crash, and everything up to there was kept. */
  cutShort: boolean;
}

const MIME: Record<RecordingExtension, [video: string, audio: string]> = {
  webm: ["video/webm", "audio/webm"],
  mkv: ["video/x-matroska", "audio/x-matroska"],
  mp4: ["video/mp4", "audio/mp4"],
};
const WEBM_CODECS = new Set(["vp8", "vp9", "av1", "opus", "vorbis"]);
const CHUNK_BYTES = 4 * 1024 * 1024;

const cancelled = () => new DOMException("Cancelled", "AbortError");

/** Opens the file. The main picture and sound tracks are kept, which is all a recorder makes. */
async function open(blob: Blob) {
  const input = new Input({ formats: [WEBM, MATROSKA, MP4], source: new BlobSource(blob) });
  try {
    if (!(await input.canRead())) throw new Error("This is not a WebM, MKV, or MP4 file, or its beginning is missing.");
    const [video, audio] = await Promise.all([input.getPrimaryVideoTrack(), input.getPrimaryAudioTrack()]).catch(() => {
      throw new Error("The part of this file that says what is inside it is missing, so it cannot be repaired.");
    });
    if (!video && !audio) throw new Error("No picture or sound was found in this file.");
    const codecs = [await video?.getCodec(), await audio?.getCodec()].filter((codec) => codec !== undefined);
    if (codecs.includes(null)) throw new Error("This file holds a kind of picture or sound that cannot be copied.");
    const isMp4 = (await input.getFormat()) === MP4;
    const extension: RecordingExtension = isMp4 ? "mp4" : codecs.every((codec) => WEBM_CODECS.has(codec!)) ? "webm" : "mkv";
    return { input, video, audio, extension };
  } catch (error) {
    input.dispose();
    throw error;
  }
}

type Opened = Awaited<ReturnType<typeof open>>;

async function describe({ input, video, audio, extension }: Opened): Promise<RecordingInfo> {
  const stored = await input.getDurationFromMetadata().catch(() => null);
  return {
    extension,
    storedSeconds: stored && Number.isFinite(stored) ? stored : null,
    video: video && { codec: String(await video.getCodec()), width: await video.getDisplayWidth(), height: await video.getDisplayHeight() },
    audio: audio && { codec: String(await audio.getCodec()), sampleRate: await audio.getSampleRate(), channels: await audio.getNumberOfChannels() },
  };
}

/** What is in the file, without changing it. */
export async function inspectRecording(blob: Blob): Promise<RecordingInfo> {
  const opened = await open(blob);
  try {
    return await describe(opened);
  } finally {
    opened.input.dispose();
  }
}

interface Lane {
  packets: AsyncGenerator<EncodedPacket, void, unknown>;
  next: EncodedPacket | null;
  add: (packet: EncodedPacket) => Promise<void>;
}

async function videoLane(track: InputVideoTrack, output: Output): Promise<Lane> {
  const source = new EncodedVideoPacketSource((await track.getCodec())!);
  output.addVideoTrack(source, { rotation: await track.getRotation() });
  let meta: EncodedVideoChunkMetadata | undefined = { decoderConfig: (await track.getDecoderConfig()) ?? undefined };
  const add = async (packet: EncodedPacket) => {
    await source.add(packet, meta);
    meta = undefined;
  };
  return { packets: new EncodedPacketSink(track).packets(), next: null, add };
}

async function audioLane(track: InputAudioTrack, output: Output): Promise<Lane> {
  const source = new EncodedAudioPacketSource((await track.getCodec())!);
  output.addAudioTrack(source);
  let meta: EncodedAudioChunkMetadata | undefined = { decoderConfig: (await track.getDecoderConfig()) ?? undefined };
  const add = async (packet: EncodedPacket) => {
    await source.add(packet, meta);
    meta = undefined;
  };
  return { packets: new EncodedPacketSink(track).packets(), next: null, add };
}

export async function fixRecording(blob: Blob, { signal, onBytes }: { signal?: AbortSignal; onBytes?: (written: number) => void } = {}): Promise<RecordingFix> {
  const opened = await open(blob);
  const { input, video, audio, extension } = opened;
  let output: Output | undefined;
  try {
    const info = await describe(opened);
    const file = new SparseBlobBuilder();
    const writable = new WritableStream<StreamTargetChunk>({
      write: (chunk) => {
        file.write(chunk.position, chunk.data);
        onBytes?.(file.size);
      },
    });
    const format = extension === "webm" ? new WebMOutputFormat() : extension === "mkv" ? new MkvOutputFormat() : new Mp4OutputFormat({ fastStart: false });
    output = new Output({ format, target: new StreamTarget(writable, { chunked: true, chunkSize: CHUNK_BYTES }) });

    const lanes: Lane[] = [];
    if (video) lanes.push(await videoLane(video, output));
    if (audio) lanes.push(await audioLane(audio, output));
    await output.start();

    // A few recorders start their first sound a moment before zero, which a file cannot hold, so everything moves together.
    const start = await input.getFirstTimestamp();
    let seconds = 0;
    let copied = 0;
    let cutShort = false;
    const advance = async (lane: Lane) => {
      try {
        lane.next = (await lane.packets.next()).value ?? null;
      } catch {
        // The rest of a file that was cut off cannot be read. What came before it is still good.
        lane.next = null;
        cutShort = true;
      }
    };
    for (const lane of lanes) await advance(lane);

    // Picture and sound go in side by side, in order of time, so neither has to wait in memory.
    for (;;) {
      if (signal?.aborted) throw cancelled();
      let lane: Lane | undefined;
      for (const item of lanes) if (item.next && (!lane || item.next.timestamp < lane.next!.timestamp)) lane = item;
      if (!lane?.next) break;
      const packet = lane.next.clone({ timestamp: Math.max(0, lane.next.timestamp - start) });
      await lane.add(packet);
      seconds = Math.max(seconds, packet.timestamp + packet.duration);
      copied += 1;
      await advance(lane);
    }
    if (copied === 0) throw new Error("No picture or sound could be read from this file.");
    await output.finalize();
    return { ...info, blob: file.toBlob(MIME[extension][video ? 0 : 1]), seconds, cutShort };
  } catch (error) {
    if (output && output.state !== "finalized") await output.cancel().catch(() => undefined);
    throw error;
  } finally {
    input.dispose();
  }
}
