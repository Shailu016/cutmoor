/**
 * The single source of truth for what each tool accepts and produces.
 *
 * Statuses mean exactly this:
 *  - supported:   verified working in the tested setup below.
 *  - limited:     works with documented restrictions, or could not be verified.
 *  - unsupported: not currently available.
 *
 * A format is only "supported" if a real file in that format went through the
 * tool's real code path and the output decoded. Everything we could not
 * produce a test file for is "limited" and says so. Statuses describe the
 * tested setup only.
 */

import { MORE_IMAGE_COMPAT, MORE_VIDEO_COMPAT } from "./formats-more";
import { AUDIO_COMPAT } from "./formats-audio";

export type FormatStatus = "supported" | "limited" | "unsupported";

export interface FormatEntry {
  label: string;
  status: FormatStatus;
  note?: string;
}

export interface ToolCompat {
  inputs: FormatEntry[];
  outputs: FormatEntry[];
  resolutions: string;
  codecs: string;
  audio?: string;
  transparency?: string;
  metadata: string;
  limitations: string[];
}

/** What the statuses were verified on. Update both fields whenever the tests are re-run. */
export const TESTED_SETUP = {
  browser: "Chrome 158, Firefox 162 and WebKit 26.5 (the engine behind Safari) on a Windows computer",
  date: "14 December 2026",
  scope:
    "Phones and Macs use the same engines but have their own limits, so check the result when you use one.",
} as const;

export const STATUS_LABEL: Record<FormatStatus, string> = {
  supported: "Supported",
  limited: "Limited",
  unsupported: "Unsupported",
};



const VIDEO_INPUTS: FormatEntry[] = [
  { label: "MP4 (H.264 + AAC)", status: "supported" },
  { label: "MOV (H.264 + AAC)", status: "supported" },
  { label: "MOV (ProRes)", status: "supported" },
  { label: "MKV (H.264 + AAC)", status: "supported" },
  { label: "AVI (MPEG-4 + MP3)", status: "supported" },
  { label: "WebM (VP8 or VP9)", status: "supported" },
  {
    label: "HEVC / H.265 (many iPhone videos)",
    status: "supported",
    note: "HDR and 10-bit recordings can look washed out; export those with the phone's \"Most compatible\" setting.",
  },
  { label: "AV1", status: "unsupported", note: "Run the file through Compress video first, which can open AV1, then use the MP4 it makes here." },
  { label: "DRM-protected video, streaming URLs", status: "unsupported", note: "Only files you already have on your device." },
];

/** Compress video reads the file with the browser's own decoder first, which opens AV1 as well; the other video tools still use FFmpeg. */
const COMPRESS_INPUTS: FormatEntry[] = VIDEO_INPUTS.map((entry) =>
  entry.label === "AV1"
    ? {
        label: "AV1 (YouTube downloads, newer phones)",
        status: "supported" as const,
        note: "Where the browser can decode AV1, such as recent Chrome and Edge. Otherwise Cutmoor says so before it starts.",
      }
    : entry,
);

const VIDEO_LIMITATIONS = [
  "Video is re-encoded, so the output is never bit-for-bit identical to the original.",
  "The FFmpeg fallback encoder is single-threaded, so long or high-resolution videos take longer on that route.",
  "Browser memory is the real size limit. Very large files can fail with an out-of-memory error; keep the original.",
  "Video metadata such as the title tag is copied to the output. We did not test every tag type, so assume other tags, including location, may be copied too.",
];

export const TOOL_COMPAT: Record<string, ToolCompat> = {
  compress: {
    inputs: COMPRESS_INPUTS,
    outputs: [{ label: "MP4 (H.264 + AAC)", status: "supported" }],
    resolutions: "You choose how much smaller the file should be; Cutmoor picks the resolution and quality. Tested from 320×180 to 4K.",
    codecs: "Output is H.264 video with AAC sound. Browser-native WebCodecs is preferred and can use device video hardware; FFmpeg WebAssembly is the fallback. The native route caps output to 30 fps when the video is at least 20 minutes long or planned video bitrate is below 1,500 kbps; otherwise it caps output at 60 fps. The FFmpeg fallback applies no frame-rate conversion filter.",
    audio: "Compatible stereo AAC may be copied. The native video route converts other sound to AAC at 128 kbps, or 96 kbps for videos at least one hour long. The full FFmpeg video fallback uses 128 kbps. A video with no sound compresses normally.",
    metadata: VIDEO_LIMITATIONS[3],
    limitations: [
      "Video is re-encoded, so the output is never bit-for-bit identical to the original.",
      "There is no manual frame-rate selector. No manual control does not guarantee that a 60 fps source stays at 60 fps on the native route.",
      "Reading 4K and AV1 video is the slowest step, so long videos can take an hour or more. Keep the tab open: a phone may pause or close a background tab.",
      "Large native-route results can be written to the browser's private storage, so free disk space matters alongside memory. Very large files can still fail on a device with little free space; keep the original.",
    ],
  },
  resize: {
    inputs: VIDEO_INPUTS,
    outputs: [{ label: "MP4 (H.264 + AAC)", status: "supported" }],
    resolutions: "Output is the exact size you choose: 9:16, 1:1, 4:5, or a custom size.",
    codecs: "Output is always H.264 video with AAC audio at 160 kbps.",
    audio: "Kept and re-encoded to AAC.",
    metadata: VIDEO_LIMITATIONS[3],
    limitations: [VIDEO_LIMITATIONS[0], VIDEO_LIMITATIONS[1], VIDEO_LIMITATIONS[2]],
  },
  trim: {
    inputs: VIDEO_INPUTS,
    outputs: [{ label: "MP4 (H.264 + AAC)", status: "supported" }],
    resolutions: "Keeps the source resolution.",
    codecs: "The cut is re-encoded to H.264 video with AAC audio at 160 kbps, for frame-accurate cuts.",
    audio: "Kept and re-encoded to AAC.",
    metadata: VIDEO_LIMITATIONS[3],
    limitations: [VIDEO_LIMITATIONS[0], VIDEO_LIMITATIONS[1], VIDEO_LIMITATIONS[2]],
  },
  convert: {
    inputs: VIDEO_INPUTS,
    outputs: [
      { label: "MP4 (H.264 + AAC)", status: "supported" },
      { label: "WebM (VP8 + Vorbis)", status: "supported", note: "Usually larger than MP4 at similar quality." },
      { label: "WebM (VP9)", status: "unsupported", note: "Not offered. WebM files are saved as VP8, which plays in the same browsers." },
      { label: "GIF", status: "supported", note: "640 px wide, 12 fps, no sound. Best under 6 seconds." },
      { label: "MP3", status: "supported", note: "Audio only, 192 kbps." },
      { label: "M4A (AAC)", status: "supported", note: "Audio only, 192 kbps." },
      { label: "WAV", status: "supported", note: "Audio only, uncompressed and large." },
    ],
    resolutions: "MP4 and WebM keep the source resolution. GIF is scaled to 640 px wide.",
    codecs: "MP4 is H.264 + AAC. WebM is VP8 + Vorbis. Audio exports re-encode the sound track.",
    audio: "Kept in MP4 and WebM. GIF has no audio. Audio exports need a video that has sound.",
    metadata: VIDEO_LIMITATIONS[3],
    limitations: [VIDEO_LIMITATIONS[0], VIDEO_LIMITATIONS[1], VIDEO_LIMITATIONS[2], "GIF is a poor format for long or detailed video; the file can be very large."],
  },
  audio: {
    inputs: [
      { label: "Video with sound: MP4, MOV, MKV, AVI, WebM", status: "supported" },
      { label: "MP3", status: "supported" },
      { label: "WAV", status: "supported" },
      { label: "M4A (AAC)", status: "supported" },
      { label: "Video with no audio track", status: "limited", note: "Fails with a clear \"no audio track\" message." },
    ],
    outputs: [
      { label: "MP3", status: "supported", note: "At the bitrate you choose." },
      { label: "M4A (AAC)", status: "supported" },
      { label: "WAV", status: "supported", note: "Uncompressed and large." },
    ],
    resolutions: "Not applicable.",
    codecs: "MP3 uses LAME, M4A uses AAC, WAV is 16-bit PCM.",
    audio: "The audio is re-encoded. Re-encoding a lossy file such as MP3 loses a little more quality.",
    metadata: "Tags such as the title may be copied to the output.",
    limitations: [VIDEO_LIMITATIONS[1], VIDEO_LIMITATIONS[2]],
  },
  frame: {
    inputs: VIDEO_INPUTS,
    outputs: [
      { label: "PNG", status: "supported", note: "Lossless." },
      { label: "JPG", status: "supported", note: "High quality." },
    ],
    resolutions: "The still is exported at the video's own resolution.",
    codecs: "Not applicable.",
    metadata: "Not copied: the image is a new file.",
    limitations: [
      "If the timestamp is outside the video, or before the first decodable frame, the result can be empty.",
      VIDEO_LIMITATIONS[2],
    ],
  },
  captions: {
    inputs: [
      { label: "SRT", status: "supported" },
      { label: "WebVTT (.vtt)", status: "supported" },
    ],
    outputs: [
      { label: "WebVTT (.vtt)", status: "supported" },
      { label: "SRT", status: "supported" },
    ],
    resolutions: "Not applicable.",
    codecs: "Plain text only.",
    metadata: "Cue numbers and timings are rewritten.",
    limitations: [
      "VTT to SRT drops cue settings and styling that SRT cannot represent, and ignores NOTE blocks.",
      "Only SRT and WebVTT are supported. Other subtitle formats, such as ASS, are not.",
    ],
  },
};

const IMAGE_INPUTS: FormatEntry[] = [
  { label: "JPG", status: "supported" },
  { label: "PNG", status: "supported", note: "Transparency is read." },
  { label: "WebP", status: "supported" },
  { label: "SVG", status: "supported", note: "Rasterised at its own size. External fonts and linked images are not fetched, so they may not appear." },
  { label: "GIF", status: "supported", note: "First frame only; the animation is not kept." },
  { label: "BMP", status: "supported" },
  { label: "AVIF", status: "limited", note: "Opens in current Chrome, Edge and Firefox, and in Safari 16.4 or later." },
  {
    label: "HEIC / HEIF (iPhone)",
    status: "limited",
    note: "Safari opens HEIC by itself. Other browsers fetch a 3 MB decoder once. Live Photos and some 10-bit HDR files can fail.",
  },
];

const IMAGE_OUTPUTS: FormatEntry[] = [
  { label: "JPG", status: "supported" },
  { label: "PNG", status: "supported", note: "Lossless." },
  {
    label: "WebP",
    status: "limited",
    note: "Works in Chrome. Safari cannot encode WebP from a canvas, so the option is disabled there instead of returning a PNG.",
  },
];

const IMAGE_LIMITATIONS = [
  "Output is capped at 16,777,216 pixels and 16,384 px per edge; larger images are scaled down.",
  "Images are re-encoded through the browser's canvas, which drops EXIF data such as camera model and location.",
  "Everything runs in memory, so very large photos can fail on phones.",
];

const IMAGE_COMPAT_BASE = {
  inputs: IMAGE_INPUTS,
  outputs: IMAGE_OUTPUTS,
  resolutions: "Up to 16,777,216 pixels total and 16,384 px on the longest edge.",
  codecs: "Encoded by your browser's own JPEG, PNG, and WebP encoders.",
  transparency: "PNG and WebP keep transparency. JPG has none, so transparent areas are filled with the background colour you choose.",
  metadata: IMAGE_LIMITATIONS[1],
  limitations: IMAGE_LIMITATIONS,
};

TOOL_COMPAT["compress-image"] = { ...IMAGE_COMPAT_BASE, resolutions: `${IMAGE_COMPAT_BASE.resolutions} Large photos can be scaled down to reach a target size.` };
TOOL_COMPAT["resize-image"] = { ...IMAGE_COMPAT_BASE };
TOOL_COMPAT["convert-image"] = {
  ...IMAGE_COMPAT_BASE,
  outputs: IMAGE_OUTPUTS.map((entry) =>
    entry.label === "PNG"
      ? { ...entry, note: "Lossless. Converting JPG to PNG cannot restore detail already lost to JPG compression." }
      : entry,
  ),
  limitations: [
    ...IMAGE_LIMITATIONS,
    "External fonts and linked images inside an SVG are not fetched, so they may not appear.",
    "Converting JPG to PNG preserves the existing pixels but cannot restore detail already lost to JPG compression.",
  ],
};
// Auto captions: the speech model has been run with real files in desktop Chrome on Windows (scripts/verify/captions-real.mjs),
// so every row says what it depends on instead of promising it works everywhere.
TOOL_COMPAT["auto-captions"] = {
  inputs: [
    { label: "MP4, MOV, WebM, MKV video", status: "limited", note: "Depends on the browser's audio decoder. Run with MP4 in Chrome." },
    { label: "MP3 and WAV audio", status: "limited", note: "Depends on the browser's audio decoder. Run with WAV and MP3 in Chrome." },
  ],
  outputs: [
    { label: "SRT and WebVTT captions", status: "limited", note: "Ready once the speech model has run." },
    { label: "Word-level JSON", status: "limited", note: "Ready once the speech model has run." },
    { label: "MP4 with captions burned in", status: "limited", note: "Needs a browser with a built-in video encoder, such as Chrome or Edge." },
    { label: "Custom caption look (font, colours, position, animation)", status: "limited", note: "Drawn into the burned-in MP4 and previewed in the page, so it has the same browser limits as the burned-in export. Saved looks stay in this browser." },
  ],
  resolutions: "Burned-in captions scale with the picture height.",
  codecs: "Audio is decoded by the browser (WebCodecs).",
  audio: "The video needs a sound track with speech.",
  metadata: "The file name and content are never sent anywhere. Only the model files are downloaded.",
  limitations: [
    "Machine captions can be wrong; review them before publishing.",
    "Songs, rap, and speech over loud music are the hardest case: where there is singing, expect more wrong words and some missing lines.",
    "Standard is a quick first pass for clear speech and can miss words on fast, noisy or accented speech; High accuracy is the accurate one.",
    "Hinglish spelling varies. Common spellings are made consistent, but names are guesses; add them in the Names and special words box.",
    "Word timing can be off by a fraction of a second.",
    "Caption fonts, colours, position and animation apply to the burned-in MP4 only; SRT and VTT carry the text and timing, and the words-per-caption split.",
    "The safe-area guides for Instagram, YouTube Shorts and TikTok are approximate and shown only in the preview.",
    "We recommend Chrome on a computer. Phones can run out of memory with High accuracy.",
    "The model downloads once and needs a connection the first time.",
  ],
};
TOOL_COMPAT["heic-to-jpg"] = {
  ...IMAGE_COMPAT_BASE,
  inputs: IMAGE_INPUTS.filter((entry) => entry.label.startsWith("HEIC") || entry.label === "JPG" || entry.label === "PNG"),
  outputs: [IMAGE_OUTPUTS[0], IMAGE_OUTPUTS[1]],
};
TOOL_COMPAT["avif-to-jpg"] = {
  ...IMAGE_COMPAT_BASE,
  inputs: [{ label: "AVIF", status: "supported", note: "Run with real files in Chrome and Firefox. Safari 16 or later can read AVIF, but has not been tested on a real Mac or iPhone." }],
  outputs: IMAGE_OUTPUTS,
};

Object.assign(TOOL_COMPAT, MORE_VIDEO_COMPAT, MORE_IMAGE_COMPAT, AUDIO_COMPAT);

export function compatForTool(slug: string): ToolCompat | undefined {
  return TOOL_COMPAT[slug];
}

/** Every format a group of tools accepts or produces, deduplicated, for the homepage summary. */
export function summarizeFormats(slugs: string[], side: "inputs" | "outputs"): FormatEntry[] {
  const seen = new Map<string, FormatEntry>();
  for (const slug of slugs) {
    for (const entry of TOOL_COMPAT[slug]?.[side] ?? []) {
      if (!seen.has(entry.label)) seen.set(entry.label, entry);
    }
  }
  return [...seen.values()];
}
