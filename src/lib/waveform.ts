/**
 * Reads a sound file's loudness outline for drawing, using the browser's own decoder. Decoding holds the whole
 * sound in memory as 32-bit samples (about 21 MB a minute for stereo at 44.1 kHz), so big files skip the picture
 * and the tools fall back to time fields.
 */

/** Above this the outline is skipped. 60 MB of MP3 is about an hour; decoded it would pass a gigabyte. */
export const WAVEFORM_MAX_BYTES = 60 * 1024 * 1024;
export const WAVEFORM_MAX_SECONDS = 30 * 60;

export interface Waveform {
  /** Peak level per bucket, 0 to 1. */
  peaks: Float32Array;
  duration: number;
}

/** Peak of the absolute sample value in each bucket, across all channels. Pure, for tests. */
export function peaksFromChannels(channels: Float32Array[], buckets: number): Float32Array {
  const out = new Float32Array(buckets);
  const length = channels[0]?.length ?? 0;
  if (length === 0 || buckets <= 0) return out;
  const size = length / buckets;
  for (let bucket = 0; bucket < buckets; bucket += 1) {
    const from = Math.floor(bucket * size);
    const to = Math.max(from + 1, Math.floor((bucket + 1) * size));
    // Long buckets are sampled with a stride; a peak outline does not need every sample.
    const stride = Math.max(1, Math.floor((to - from) / 400));
    let peak = 0;
    for (const data of channels) {
      for (let index = from; index < to && index < length; index += stride) {
        const value = Math.abs(data[index]);
        if (value > peak) peak = value;
      }
    }
    out[bucket] = Math.min(1, peak);
  }
  return out;
}

export async function readWaveform(file: File, buckets = 600, signal?: AbortSignal): Promise<Waveform | null> {
  if (file.size > WAVEFORM_MAX_BYTES || typeof window === "undefined") return null;
  const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Context) return null;
  const context = new Context();
  try {
    const data = await file.arrayBuffer();
    if (signal?.aborted) return null;
    const audio = await context.decodeAudioData(data);
    if (signal?.aborted || audio.duration > WAVEFORM_MAX_SECONDS) return null;
    const channels = Array.from({ length: audio.numberOfChannels }, (_, index) => audio.getChannelData(index));
    return { peaks: peaksFromChannels(channels, buckets), duration: audio.duration };
  } catch {
    // Some containers (or a video with no sound) cannot be decoded here; the tools still work without a picture.
    return null;
  } finally {
    void context.close().catch(() => undefined);
  }
}
