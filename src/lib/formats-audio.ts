import type { FormatEntry, ToolCompat } from "./formats";

/**
 * Format tables for the sound tools. Every tool runs the same FFmpeg reader, so inputs were checked once through
 * each tool's exact command in the FFmpeg engine in desktop Chrome (a test tone in each format, and the browser's own
 * WebM/Opus recording), and the page buttons were checked with MP3 and WAV files. Opus is not offered as an output:
 * its encoder crashes this WebAssembly build.
 */

const IN_COMMON: FormatEntry[] = [
  { label: "MP3", status: "supported" },
  { label: "WAV", status: "supported" },
  { label: "M4A / AAC", status: "supported" },
  { label: "FLAC", status: "supported" },
  { label: "OGG (Vorbis)", status: "supported" },
];

const IN_MORE: FormatEntry[] = [
  { label: "WebM / Opus", status: "supported", note: "Checked with a recording made by Chrome." },
  { label: "WMA, AIFF", status: "supported" },
  { label: "Video (MP4)", status: "supported", note: "The sound track is used; the picture is left out." },
  { label: "Other video (MOV, MKV, WebM)", status: "supported", note: "The sound track is used; the picture is left out." },
];

const OUTPUTS: FormatEntry[] = [
  { label: "MP3", status: "supported" },
  { label: "M4A (AAC)", status: "supported" },
  { label: "WAV (16-bit)", status: "supported" },
  { label: "FLAC", status: "supported" },
  { label: "OGG (Vorbis)", status: "supported" },
  { label: "Opus", status: "unsupported", note: "Not offered for saving. M4A is the closest choice for a small file." },
];

const NOTES = [
  "Lossy outputs (MP3, M4A, OGG) are encoded again, which loses a little detail. Choose WAV or FLAC to avoid that.",
  "Only the first sound track of a file is used. Cover art and other tracks are left out.",
  "FFmpeg runs in your browser on one thread; a long file can take a while on a phone.",
];


function audioTool(extra: Partial<ToolCompat> & Pick<ToolCompat, "codecs">): ToolCompat {
  return {
    inputs: [...IN_COMMON, ...IN_MORE],
    outputs: OUTPUTS,
    resolutions: "Sound only. Sample rate is kept, except where a tool notes otherwise.",
    metadata: "Tags such as the title may be copied to the output. We did not test every tag type.",
    limitations: NOTES,
    ...extra,
  };
}

export const AUDIO_COMPAT: Record<string, ToolCompat> = {
  "audio-cutter": audioTool({
    codecs: "MP3 (LAME), AAC, 16-bit PCM, FLAC, or Vorbis, at the bitrate you choose (64 to 320 kbps).",
    audio: "Cut to the tenth of a second, with optional fade in and fade out.",
  }),
  "audio-converter": audioTool({
    codecs: "MP3 (LAME), AAC, 16-bit PCM, FLAC, or Vorbis, at the bitrate you choose (64 to 320 kbps).",
    audio: "Channels and sample rate are kept.",
  }),
  "compress-audio": audioTool({
    outputs: OUTPUTS.filter((entry) => ["MP3", "M4A (AAC)", "OGG (Vorbis)"].includes(entry.label)),
    codecs: "MP3 (LAME), AAC, or Vorbis from 32 to 160 kbps, stereo or mono.",
    audio: "Mono mixes both channels into one.",
  }),
  "change-volume": audioTool({
    codecs: "Same encoders as the Audio converter.",
    audio: "Gain from -20 to +20 dB with a limiter on boosts, or EBU R128 loudness normalization.",
    resolutions: "Normalized files are written at 48 kHz.",
    limitations: [...NOTES, "Normalizing works in one pass and holds peaks under -1.5 dB, so speech with sharp peaks can finish 1 to 2 LU under the target. In our speech test a -14 target gave -15.4."],
  }),
  "audio-speed": audioTool({
    codecs: "Same encoders as the Audio converter.",
    audio: "0.25x to 4x. Keep the pitch uses time-stretching; without it, pitch moves with speed.",
    resolutions: "Tape-style speed changes are written at 48 kHz.",
  }),
  "change-pitch": audioTool({
    codecs: "Same encoders as the Audio converter.",
    audio: "-12 to +12 semitones; length and tempo are kept.",
    resolutions: "Written at 48 kHz.",
  }),
  "reverse-audio": audioTool({
    codecs: "Same encoders as the Audio converter.",
    audio: "The whole sound is reversed.",
    limitations: [...NOTES, "The whole sound is held in memory, so the tool refuses files longer than 20 minutes. A 20-minute MP3 was reversed in desktop Chrome."],
  }),
  "join-audio": audioTool({
    codecs: "Same encoders as the Audio converter.",
    audio: "Every file is converted to 48 kHz stereo before joining, so mixed formats join cleanly. Optional crossfade of 1 to 5 seconds.",
    resolutions: "Written at 48 kHz stereo.",
  }),
  "remove-silence": audioTool({
    codecs: "Same encoders as the Audio converter.",
    audio: "Pauses longer than the length you choose are shortened; a short breath can be kept.",
    limitations: [...NOTES, "Made for speech. Quiet passages in music can be shortened too."],
  }),
};

export const AUDIO_SLUGS = new Set(Object.keys(AUDIO_COMPAT));

