/**
 * FFmpeg arguments for the audio tools. Pure functions, so every command can be unit-tested without a browser.
 * Every command reads the first sound track of the first input and writes one audio file.
 */

/** Opus output is left out on purpose: its encoder crashes this FFmpeg WebAssembly build (memory access out of bounds). */
export type AudioOutFormat = "mp3" | "m4a" | "wav" | "flac" | "ogg";

export interface AudioFormatInfo {
  format: AudioOutFormat;
  label: string;
  /** Lossy formats take a bitrate; lossless ones ignore it. */
  lossy: boolean;
  mime: string;
  note: string;
}

export const AUDIO_FORMATS: AudioFormatInfo[] = [
  { format: "mp3", label: "MP3", lossy: true, mime: "audio/mpeg", note: "Plays everywhere. The safe choice for sharing." },
  { format: "m4a", label: "M4A", lossy: true, mime: "audio/mp4", note: "AAC sound. A little smaller than MP3 at the same quality; Apple's default." },
  { format: "wav", label: "WAV", lossy: false, mime: "audio/wav", note: "Uncompressed 16-bit. Large, but every editor opens it." },
  { format: "flac", label: "FLAC", lossy: false, mime: "audio/flac", note: "Lossless and about half the size of WAV." },
  { format: "ogg", label: "OGG", lossy: true, mime: "audio/ogg", note: "Vorbis sound. Common in games and Linux apps." },
];

export function audioFormatInfo(format: AudioOutFormat): AudioFormatInfo {
  return AUDIO_FORMATS.find((item) => item.format === format) ?? AUDIO_FORMATS[0];
}

export const BITRATES = [64, 96, 128, 192, 256, 320] as const;

/** Clamp to what the encoders accept here. */
export function safeBitrate(_format: AudioOutFormat, kbps: number): number {
  return Math.round(Math.min(320, Math.max(32, kbps)));
}

/** Encoder settings for one output format. */
export function encodeArgs(format: AudioOutFormat, kbps = 192, options: { mono?: boolean } = {}): string[] {
  const channels = options.mono ? ["-ac", "1"] : [];
  const rate = safeBitrate(format, kbps);
  switch (format) {
    case "mp3":
      return [...channels, "-c:a", "libmp3lame", "-b:a", `${rate}k`];
    case "m4a":
      return [...channels, "-c:a", "aac", "-b:a", `${rate}k`, "-movflags", "+faststart"];
    case "wav":
      return [...channels, "-c:a", "pcm_s16le"];
    case "flac":
      return [...channels, "-c:a", "flac", "-compression_level", "8"];
    case "ogg":
      return [...channels, "-c:a", "libvorbis", "-b:a", `${rate}k`];
  }
}

/** Shared head: read the input, drop pictures (cover art, video), and keep only the first sound track. */
function head(input: string): string[] {
  return ["-hide_banner", "-i", input, "-vn", "-map", "0:a:0"];
}

/** Seconds as FFmpeg reads them, with millisecond precision and no exponent notation. */
export function sec(value: number): string {
  return Math.max(0, value).toFixed(3);
}

export interface EncodeOptions {
  input: string;
  output: string;
  format: AudioOutFormat;
  kbps?: number;
  mono?: boolean;
}

export function buildAudioConvertArgs({ input, output, format, kbps = 192, mono }: EncodeOptions): string[] {
  return [...head(input), ...encodeArgs(format, kbps, { mono }), "-y", output];
}

export interface CutOptions extends EncodeOptions {
  start: number;
  end: number;
  fadeIn?: number;
  fadeOut?: number;
}

/**
 * Keeps start..end. Trimming with a filter (not -ss) is sample-accurate and resets the clock to zero, so the
 * fades below are placed relative to the kept part.
 */
export function buildAudioCutArgs({ input, output, format, kbps = 192, start, end, fadeIn = 0, fadeOut = 0, mono }: CutOptions): string[] {
  const length = Math.max(0, end - start);
  const filters = [`atrim=start=${sec(start)}:end=${sec(end)}`, "asetpts=PTS-STARTPTS"];
  const inLen = Math.min(fadeIn, length);
  const outLen = Math.min(fadeOut, length);
  if (inLen > 0) filters.push(`afade=t=in:st=0:d=${sec(inLen)}`);
  if (outLen > 0) filters.push(`afade=t=out:st=${sec(length - outLen)}:d=${sec(outLen)}`);
  return [...head(input), "-af", filters.join(","), ...encodeArgs(format, kbps, { mono }), "-y", output];
}

export type VolumeMode = { kind: "gain"; db: number } | { kind: "normalize"; lufs: number };

/**
 * Gain changes the level by a fixed amount; a limiter stops a boost from clipping. Normalize measures loudness
 * (EBU R128) and sets it to a target, which is what streaming services do.
 */
export function buildVolumeArgs({ input, output, format, kbps = 192, mode }: EncodeOptions & { mode: VolumeMode }): string[] {
  const filter =
    mode.kind === "gain"
      ? mode.db > 0
        ? `volume=${mode.db}dB,alimiter=limit=0.89:attack=5:release=50:level=0`
        : `volume=${mode.db}dB`
      : `loudnorm=I=${mode.lufs}:TP=-1.5:LRA=11`;
  // loudnorm works at 192 kHz internally; bring the result back to a normal rate.
  const rate = mode.kind === "normalize" ? ["-ar", "48000"] : [];
  return [...head(input), "-af", filter, ...rate, ...encodeArgs(format, kbps), "-y", output];
}

/** atempo accepts 0.5 to 2.0 per stage, so larger changes are a chain of stages. */
export function tempoChain(factor: number): string[] {
  const stages: string[] = [];
  let left = factor;
  while (left > 2.0 + 1e-9) {
    stages.push("atempo=2.0");
    left /= 2.0;
  }
  while (left < 0.5 - 1e-9) {
    stages.push("atempo=0.5");
    left /= 0.5;
  }
  if (Math.abs(left - 1) > 1e-6) stages.push(`atempo=${left.toFixed(6).replace(/0+$/, "").replace(/\.$/, "")}`);
  return stages;
}

const WORK_RATE = 48000;

/** Plays faster or slower. With keepPitch the voice sounds normal; without it the pitch moves too, like a tape. */
export function buildAudioSpeedArgs({ input, output, format, kbps = 192, speed, keepPitch }: EncodeOptions & { speed: number; keepPitch: boolean }): string[] {
  const filters = keepPitch
    ? tempoChain(speed)
    : [`aresample=${WORK_RATE}`, `asetrate=${Math.round(WORK_RATE * speed)}`, `aresample=${WORK_RATE}`];
  const filter = filters.length ? filters.join(",") : "anull";
  return [...head(input), "-af", filter, ...encodeArgs(format, kbps), "-y", output];
}

/** Moves the pitch by semitones and keeps the length: resample to shift pitch, then time-stretch back. */
export function buildPitchArgs({ input, output, format, kbps = 192, semitones }: EncodeOptions & { semitones: number }): string[] {
  const factor = Math.pow(2, semitones / 12);
  const filters =
    semitones === 0
      ? ["anull"]
      : [`aresample=${WORK_RATE}`, `asetrate=${Math.round(WORK_RATE * factor)}`, `aresample=${WORK_RATE}`, ...tempoChain(1 / factor)];
  return [...head(input), "-af", filters.join(","), ...encodeArgs(format, kbps), "-y", output];
}

export function buildAudioReverseArgs({ input, output, format, kbps = 192 }: EncodeOptions): string[] {
  return [...head(input), "-af", "areverse", ...encodeArgs(format, kbps), "-y", output];
}

export interface SilenceOptions extends EncodeOptions {
  /** Anything quieter than this counts as silence, in dBFS. */
  thresholdDb: number;
  /** Only pauses at least this long are shortened. */
  minSilence: number;
  /** How much of each pause is left in, so speech still breathes. */
  keep: number;
  /** Also trim silence at the very start. */
  trimStart: boolean;
}

export interface Pause {
  start: number;
  /** Infinity when the sound ends inside the pause. */
  end: number;
}

/**
 * The first pass: print where the pauses are and write nothing. FFmpeg can shorten pauses in one go (silenceremove
 * with stop_silence), but in this build that setting also swallows short pauses and bits of speech, so the pauses are
 * found here and cut exactly by buildSilenceRemoveArgs.
 */
export function buildPauseScanArgs({ input, thresholdDb, minSilence }: Pick<SilenceOptions, "input" | "thresholdDb" | "minSilence">): string[] {
  // This filter looks at single peaks, and background noise peaks about 12 dB above its average level.
  return [...head(input), "-af", `silencedetect=noise=${thresholdDb + 12}dB:d=${sec(minSilence)}`, "-f", "null", "-"];
}

export function parsePauses(lines: readonly string[]): Pause[] {
  const pauses: Pause[] = [];
  for (const line of lines) {
    const start = line.match(/silence_start:\s*(-?[\d.]+(?:e-?\d+)?)/);
    if (start) pauses.push({ start: Math.max(0, Number(start[1])), end: Infinity });
    const end = line.match(/silence_end:\s*(-?[\d.]+(?:e-?\d+)?)/);
    const last = pauses.at(-1);
    if (end && last) last.end = Number(end[1]);
  }
  return pauses;
}

/** True when one pause runs from start to end, so there is nothing to keep. */
export function isAllSilence(pauses: readonly Pause[], duration = 0): boolean {
  const [only] = pauses;
  return pauses.length === 1 && only.start < 0.05 && (only.end === Infinity || (duration > 0 && only.end >= duration - 0.05));
}

/** True where the sound should be dropped. Nested halves keep it quick on a recording with hundreds of pauses. */
function dropAt(cuts: readonly Pause[]): string {
  if (cuts.length === 1) return Number.isFinite(cuts[0].end) ? `between(t,${sec(cuts[0].start)},${sec(cuts[0].end)})` : `gte(t,${sec(cuts[0].start)})`;
  const middle = cuts.length >> 1;
  return `if(lt(t,${sec(cuts[middle].start)}),${dropAt(cuts.slice(0, middle))},${dropAt(cuts.slice(middle))})`;
}

export function buildSilenceRemoveArgs({ input, output, format, kbps = 192, thresholdDb, keep, trimStart }: SilenceOptions, pauses: readonly Pause[]): string[] {
  // Half of what is kept stays on each side of the cut, so neither the end of one word nor the start of the next is touched.
  // Even a full cut leaves a twentieth of a second, because words fade out below the level that counts as silence.
  const margin = Math.max(keep / 2, 0.05);
  const cuts = pauses
    .map(({ start, end }) => ({ start: start + margin, end: end - margin }))
    .filter(({ start, end }) => end - start > 0.01);
  const filters = [
    ...(cuts.length > 0 ? ["asetnsamples=n=256:p=0", `aselect='not(${dropAt(cuts)})'`, "asetpts=N/SR/TB"] : []),
    ...(trimStart ? [`silenceremove=start_periods=1:start_threshold=${thresholdDb}dB:start_silence=${sec(Math.min(keep, 0.1))}`] : []),
  ];
  return [...head(input), "-af", filters.join(",") || "anull", ...encodeArgs(format, kbps), "-y", output];
}

/**
 * Joins inputs end to end. Each one is brought to the same rate and layout first, because concat and acrossfade
 * refuse mismatched streams. With a crossfade, each join overlaps the two sounds for that many seconds.
 */
export function buildAudioJoinArgs({
  inputs,
  output,
  format,
  kbps = 192,
  crossfade = 0,
}: {
  inputs: string[];
  output: string;
  format: AudioOutFormat;
  kbps?: number;
  crossfade?: number;
}): string[] {
  const args = ["-hide_banner"];
  for (const name of inputs) args.push("-i", name);
  const prep = inputs.map((_, index) => `[${index}:a:0]aresample=${WORK_RATE},aformat=sample_fmts=fltp:channel_layouts=stereo[a${index}]`);
  let graph: string;
  if (crossfade > 0 && inputs.length > 1) {
    const steps: string[] = [];
    let last = "a0";
    for (let index = 1; index < inputs.length; index += 1) {
      const out = index === inputs.length - 1 ? "out" : `x${index}`;
      steps.push(`[${last}][a${index}]acrossfade=d=${sec(crossfade)}:c1=tri:c2=tri[${out}]`);
      last = out;
    }
    graph = [...prep, ...steps].join(";");
  } else {
    const labels = inputs.map((_, index) => `[a${index}]`).join("");
    graph = [...prep, `${labels}concat=n=${inputs.length}:v=0:a=1[out]`].join(";");
  }
  return [...args, "-filter_complex", graph, "-map", "[out]", ...encodeArgs(format, kbps), "-y", output];
}

/** What the output will roughly weigh, for lossy formats. Lossless sizes depend on the sound itself. */
export function estimateBytes(format: AudioOutFormat, kbps: number, seconds: number, mono = false): number | null {
  if (!(seconds > 0)) return null;
  if (format === "wav") return Math.round(seconds * 48000 * (mono ? 1 : 2) * 2);
  if (format === "flac") return null;
  return Math.round((safeBitrate(format, kbps) * 1000 * seconds) / 8);
}

/** Sound that has to sit in memory at once (reverse), as 32-bit float stereo at 48 kHz. */
export function decodedBytes(seconds: number): number {
  return Math.round(seconds * WORK_RATE * 2 * 4);
}
