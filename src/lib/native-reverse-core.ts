import type { AudioSample, InputAudioTrack, VideoSample } from "mediabunny";
import {
  diskSink,
  ensureAacEncoder,
  even,
  MAX_ENCODER_QUEUE,
  MAX_UNWRITTEN_PACKETS,
  memorySink,
  pickH264Config,
  REPORT_EVERY_MS,
  USE_DISK_FROM_BYTES,
  WRITE_CHUNK_BYTES,
  type CompressEvents,
  type CompressOutput,
} from "./native-compress-core";

/**
 * Plays a video backwards without ever holding the whole of it in memory. The clip is cut into short stretches;
 * starting with the last one, each stretch is decoded, its frames are encoded in reverse order, and the memory is
 * freed before the stretch before it is read. The same is done for the sound.
 */
export interface ReverseJob {
  kind: "reverse";
  file: File;
  /** Sound already converted by the FFmpeg engine, when the browser cannot decode the original. */
  convertedAudio: Blob | null;
  durationSeconds: number;
  outputName: string;
}

/** Decoded frames held at one time. This, not the length of the video, decides how much memory the job needs. */
export const FRAME_MEMORY_BYTES = 192 * 1024 * 1024;
const AUDIO_WINDOW_SECONDS = 4;
const AUDIO_KBPS = 160;
const KEYFRAME_SECONDS = 2;

export function framesPerWindow(width: number, height: number): number {
  return Math.max(4, Math.min(120, Math.floor(FRAME_MEMORY_BYTES / Math.max(1, width * height * 1.5))));
}

/** Keeps the picture about as good as the source; a second encode needs a little more than the first. */
export function reverseBitrateKbps(sourceKbps: number, width: number, height: number, fps: number): number {
  const floor = (width * height * Math.min(fps, 60) * 0.07) / 1000;
  return Math.round(Math.min(40_000, Math.max(floor, sourceKbps * 1.15)));
}

/** The stretches to read, last first: each is the index of its first frame and one past its last. */
export function reverseWindows(frameCount: number, size: number): Array<[number, number]> {
  const windows: Array<[number, number]> = [];
  for (let end = frameCount; end > 0; end -= size) windows.push([Math.max(0, end - size), end]);
  return windows;
}

interface HeldFrame {
  data: Uint8Array<ArrayBuffer>;
  init: VideoFrameBufferInit;
}

/** Players read a small video that names no colour space as standard definition; the copy has to say the same. */
const STANDARD_DEFINITION: VideoColorSpaceInit = { primaries: "smpte170m", transfer: "smpte170m", matrix: "smpte170m", fullRange: false };

/** Copies a decoded frame out of the decoder, which stops working if its own frames are kept. */
async function holdFrame(sample: VideoSample, timestampUs: number, durationUs: number, canvas: { current: OffscreenCanvas | null }, assumed: VideoColorSpaceInit | null): Promise<HeldFrame> {
  const frame = sample.toVideoFrame();
  try {
    const width = frame.visibleRect?.width ?? frame.codedWidth;
    const height = frame.visibleRect?.height ?? frame.codedHeight;
    const shape = { codedWidth: width, codedHeight: height, displayWidth: frame.displayWidth, displayHeight: frame.displayHeight, timestamp: timestampUs, duration: durationUs };
    if (frame.format) {
      const data = new Uint8Array(frame.allocationSize());
      const layout = await frame.copyTo(data);
      return { data, init: { ...shape, format: frame.format, layout, colorSpace: assumed ?? frame.colorSpace.toJSON() } };
    }
    // Some decoders hand out frames that cannot be read directly; those are drawn and read back instead.
    canvas.current ??= new OffscreenCanvas(width, height);
    const context = canvas.current.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("This browser cannot read the decoded frames.");
    context.drawImage(frame, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height).data;
    return { data: new Uint8Array(pixels.buffer as ArrayBuffer), init: { ...shape, displayWidth: width, displayHeight: height, format: "RGBA" } };
  } finally {
    frame.close();
  }
}

/** Reads one stretch of sound as left and right (or one) channel, ready to be turned around. */
async function readAudio(samples: AsyncGenerator<AudioSample, void, unknown>, from: number, frames: number, rate: number, channels: number): Promise<Float32Array[]> {
  const out = Array.from({ length: channels }, () => new Float32Array(frames));
  for await (const sample of samples) {
    try {
      const at = Math.round((sample.timestamp - from) * rate);
      const skip = Math.max(0, -at);
      const count = Math.min(sample.numberOfFrames - skip, frames - Math.max(0, at));
      if (count <= 0) continue;
      const planes = Array.from({ length: sample.numberOfChannels }, (_, index) => {
        const plane = new Float32Array(count);
        sample.copyTo(plane, { planeIndex: index, format: "f32-planar", frameOffset: skip, frameCount: count });
        return plane;
      });
      for (let channel = 0; channel < channels; channel += 1) {
        const target = out[channel];
        const start = Math.max(0, at);
        const own = planes[Math.min(channel, planes.length - 1)];
        // Surround (5.1) is mixed down: centre and the rear channel of the same side are folded in.
        const centre = planes.length >= 6 ? planes[2] : null;
        const rear = planes.length >= 6 ? planes[4 + channel] : null;
        for (let i = 0; i < count; i += 1) {
          const value = centre && rear ? own[i] + 0.7 * centre[i] + 0.7 * rear[i] : own[i];
          target[start + i] = Math.max(-1, Math.min(1, value));
        }
      }
    } finally {
      sample.close();
    }
  }
  return out;
}

export async function runReverse(job: ReverseJob, events: CompressEvents): Promise<CompressOutput> {
  const { ALL_FORMATS, AudioSample, AudioSampleSink, AudioSampleSource, BlobSource, EncodedPacket, EncodedPacketSink, EncodedVideoPacketSource, Input, Mp4OutputFormat, Output, StreamTarget, VideoSampleSink } =
    await import("mediabunny");
  events.status("Reading the video…");
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(job.file) });
  const audioInput = job.convertedAudio ? new Input({ formats: ALL_FORMATS, source: new BlobSource(job.convertedAudio) }) : null;
  let lastReport = 0;
  const reportBytes = (bytes: number) => {
    const now = performance.now();
    if (now - lastReport < REPORT_EVERY_MS) return;
    lastReport = now;
    events.outputBytes(bytes);
  };
  let encoder: VideoEncoder | null = null;
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video) throw new Error("This file has no video track.");

    // Every frame's time, from the file's index. Nothing is decoded here.
    const packets: Array<{ time: number; duration: number }> = [];
    let sourceBytes = 0;
    for await (const packet of new EncodedPacketSink(video).packets(undefined, undefined, { metadataOnly: true })) {
      packets.push({ time: packet.timestamp, duration: packet.duration });
      sourceBytes += packet.byteLength;
    }
    packets.sort((a, b) => a.time - b.time);
    if (!packets.length) throw new Error("This file has no video frames.");
    const first = packets[0].time;
    const last = packets[packets.length - 1];
    const length = Math.max(0.001, last.time + (last.duration || 1 / 30) - first);
    const end = first + length;
    const fps = Math.max(1, Math.min(120, packets.length / length));

    const [displayWidth, displayHeight, rotation, flip] = await Promise.all([video.getDisplayWidth(), video.getDisplayHeight(), video.getRotation(), video.getFlip()]);
    const sideways = rotation === 90 || rotation === 270;
    const width = even(sideways ? displayHeight : displayWidth);
    const height = even(sideways ? displayWidth : displayHeight);
    const declared = await video.getColorSpace().catch(() => null);
    const assumed = !declared?.matrix && width < 1280 && height < 720 ? STANDARD_DEFINITION : null;
    const kbps = reverseBitrateKbps((sourceBytes * 8) / length / 1000, width, height, fps);
    const config = await pickH264Config(width, height, kbps, Math.round(fps));

    const audioTrack: InputAudioTrack | null = await (audioInput ?? input).getPrimaryAudioTrack();
    if (audioTrack) await ensureAacEncoder();

    const expectedBytes = Math.ceil(((kbps + (audioTrack ? AUDIO_KBPS : 0)) * 1000 * length) / 8);
    const sink = (expectedBytes >= USE_DISK_FROM_BYTES ? await diskSink(job.outputName, expectedBytes, reportBytes, events) : null) ?? memorySink(reportBytes);
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: false }), target: new StreamTarget(sink.stream, { chunked: true, chunkSize: WRITE_CHUNK_BYTES }) });

    try {
      const videoSource = new EncodedVideoPacketSource("avc");
      output.addVideoTrack(videoSource, { rotation, flip });
      const audioSource = audioTrack ? new AudioSampleSource({ codec: "aac", bitrate: AUDIO_KBPS * 1000 }) : null;
      if (audioSource) output.addAudioTrack(audioSource);
      await output.start();

      // The sound, turned around one stretch at a time and kept level with the picture.
      const rate = audioTrack?.sampleRate ?? 0;
      const channels = Math.min(2, audioTrack?.numberOfChannels ?? 0);
      const audioSink = audioTrack ? new AudioSampleSink(audioTrack) : null;
      const totalAudioFrames = Math.round(length * rate);
      let audioWritten = 0;
      const addAudioUntil = async (outputTime: number) => {
        while (audioSink && audioSource && audioWritten < totalAudioFrames && audioWritten / rate < outputTime) {
          const frames = Math.min(Math.round(AUDIO_WINDOW_SECONDS * rate), totalAudioFrames - audioWritten);
          const from = end - (audioWritten + frames) / rate;
          const planes = await readAudio(audioSink.samples(from, from + frames / rate), from, frames, rate, channels);
          const data = new Float32Array(frames * channels);
          planes.forEach((plane, index) => data.set(plane.reverse(), index * frames));
          const sample = new AudioSample({ data, format: "f32-planar", numberOfChannels: channels, sampleRate: rate, timestamp: audioWritten / rate });
          await audioSource.add(sample);
          sample.close();
          audioWritten += frames;
        }
      };

      let failure: Error | null = null;
      let writing: Promise<void> = Promise.resolve();
      let unwritten = 0;
      encoder = new VideoEncoder({
        output: (chunk, metadata) => {
          const packet = EncodedPacket.fromEncodedChunk(chunk);
          unwritten += 1;
          writing = writing
            .then(async () => {
              if (failure) return;
              await addAudioUntil(packet.timestamp);
              await videoSource.add(packet, metadata);
            })
            .catch((error: unknown) => {
              failure ??= error instanceof Error ? error : new Error(String(error));
            })
            .finally(() => {
              unwritten -= 1;
            });
        },
        error: (error) => {
          failure ??= error;
        },
      });
      encoder.configure(config);

      events.status("Reversing…");
      const sampleSink = new VideoSampleSink(video);
      const canvas: { current: OffscreenCanvas | null } = { current: null };
      const room = () => new Promise((resolve) => setTimeout(resolve, 2));
      const keyframeEvery = Math.max(1, Math.round(fps * KEYFRAME_SECONDS));
      let sent = 0;
      for (const [from, to] of reverseWindows(packets.length, framesPerWindow(width, height))) {
        const held: HeldFrame[] = [];
        for await (const sample of sampleSink.samples(packets[from].time, to < packets.length ? packets[to].time : Number.POSITIVE_INFINITY)) {
          try {
            if (failure) throw failure;
            const duration = sample.duration || 1 / fps;
            // A frame shown from t to t+d in the original is shown from end-t-d in the reversed copy.
            const reversed = Math.max(0, end - sample.timestamp - duration);
            held.push(await holdFrame(sample, Math.round(reversed * 1e6), Math.round(duration * 1e6), canvas, assumed));
          } finally {
            sample.close();
          }
        }
        while (held.length) {
          const next = held.pop()!;
          const frame = new VideoFrame(next.data, next.init);
          while (encoder.encodeQueueSize > MAX_ENCODER_QUEUE || unwritten > MAX_UNWRITTEN_PACKETS) await room();
          if (failure) {
            frame.close();
            throw failure;
          }
          encoder.encode(frame, { keyFrame: sent % keyframeEvery === 0 });
          frame.close();
          sent += 1;
          events.progress(Math.min(0.99, sent / packets.length));
        }
      }
      if (!sent) throw new Error("No frames could be decoded from this video.");
      await encoder.flush();
      await writing;
      if (failure) throw failure;
      await addAudioUntil(Number.POSITIVE_INFINITY);
      await output.finalize();
      const blob = await sink.finish();
      events.outputBytes(blob.size);
      return { blob, storageName: sink.storageName };
    } catch (error) {
      await output.cancel().catch(() => undefined);
      await sink.discard();
      throw error;
    }
  } finally {
    if (encoder && encoder.state !== "closed") encoder.close();
    input.dispose();
    audioInput?.dispose();
  }
}
