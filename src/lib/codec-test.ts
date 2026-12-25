/**
 * Asks the browser which kinds of video, sound and pictures it can play, make and record. Every answer comes from the
 * browser itself when the page is open, not from a list of browser versions. Nothing about the visitor is sent anywhere.
 */

export type Answer = "yes" | "maybe" | "no";

export interface VideoCodec {
  name: string;
  where: string;
  mime: string;
  codec?: string;
  record?: string[];
}

export interface SoundCodec {
  name: string;
  where: string;
  mime: string | string[];
  codec?: string;
  /** Uncompressed sound, which a page can write by itself. */
  plain?: boolean;
  record?: string[];
}

export interface PictureFormat {
  name: string;
  where: string;
  type: string;
  /** A tiny real picture to open. Left out for formats that every browser reads. */
  sample?: string;
}

/*
 * Browsers do not agree on how a format is spelled, so some questions are asked in several ways and the best answer
 * counts. Chrome knows FLAC only without a codec name, and says that it can record HEVC only to the full name.
 */

/** Each is asked for at 1920 × 1080 and 30 frames a second. */
export const VIDEO_CODECS: VideoCodec[] = [
  { name: "H.264", where: "Most MP4 and MOV files", mime: 'video/mp4; codecs="avc1.640028"', codec: "avc1.640028", record: ["video/mp4;codecs=avc1", "video/mp4;codecs=avc1.42E01E", "video/webm;codecs=h264", "video/x-matroska;codecs=avc1"] },
  { name: "HEVC (H.265)", where: "iPhone video, 4K cameras", mime: 'video/mp4; codecs="hvc1.1.6.L120.B0"', codec: "hvc1.1.6.L120.B0", record: ["video/mp4;codecs=hvc1", "video/mp4;codecs=hvc1.1.6.L120.B0", "video/x-matroska;codecs=hvc1.1.6.L120.B0"] },
  { name: "HEVC 10-bit", where: "iPhone HDR video", mime: 'video/mp4; codecs="hvc1.2.4.L120.B0"', codec: "hvc1.2.4.L120.B0", record: ["video/mp4;codecs=hvc1.2.4.L120.B0", "video/x-matroska;codecs=hvc1.2.4.L120.B0"] },
  { name: "VP8", where: "Older WebM files", mime: 'video/webm; codecs="vp8"', codec: "vp8", record: ["video/webm;codecs=vp8"] },
  { name: "VP9", where: "WebM files, YouTube", mime: 'video/webm; codecs="vp09.00.40.08"', codec: "vp09.00.40.08", record: ["video/webm;codecs=vp9", "video/mp4;codecs=vp9"] },
  { name: "AV1", where: "Newer web video", mime: 'video/mp4; codecs="av01.0.08M.08"', codec: "av01.0.08M.08", record: ["video/webm;codecs=av01", "video/mp4;codecs=av01", "video/mp4;codecs=av01.0.08M.08"] },
  { name: "Theora", where: "Old OGV files", mime: 'video/ogg; codecs="theora"' },
  { name: "MPEG-4 Part 2", where: "Old AVI files, DivX, Xvid", mime: 'video/mp4; codecs="mp4v.20.9"' },
];

export const SOUND_CODECS: SoundCodec[] = [
  { name: "AAC", where: "M4A, most MP4 files", mime: 'audio/mp4; codecs="mp4a.40.2"', codec: "mp4a.40.2", record: ["audio/mp4;codecs=mp4a.40.2"] },
  { name: "MP3", where: "MP3 files", mime: 'audio/mpeg; codecs="mp3"', codec: "mp3", record: ["audio/mpeg"] },
  { name: "Opus", where: "WebM, voice messages", mime: 'audio/webm; codecs="opus"', codec: "opus", record: ["audio/webm;codecs=opus", "audio/ogg;codecs=opus"] },
  { name: "Vorbis", where: "OGG files", mime: 'audio/ogg; codecs="vorbis"', codec: "vorbis", record: ["audio/ogg;codecs=vorbis", "audio/webm;codecs=vorbis"] },
  { name: "FLAC", where: "Lossless music", mime: ["audio/flac", 'audio/flac; codecs="flac"'], codec: "flac", record: ["audio/flac", "audio/ogg;codecs=flac", "audio/mp4;codecs=flac"] },
  { name: "WAV", where: "Uncompressed sound", mime: 'audio/wav; codecs="1"', plain: true, record: ["audio/wav"] },
  { name: "Dolby Digital Plus", where: "Films and TV recordings", mime: 'audio/mp4; codecs="ec-3"' },
];

export const PICTURE_FORMATS: PictureFormat[] = [
  { name: "JPG", where: "Photos everywhere", type: "image/jpeg" },
  { name: "PNG", where: "Screenshots, logos", type: "image/png" },
  { name: "WebP", where: "Pictures on websites", type: "image/webp", sample: "UklGRn4AAABXRUJQVlA4IHIAAADQBACdASpAAEAAPzmcw1yvKyckogmZ4CcJQBfmCVx+AGZDgoL6+K8X/+bd//+cAAD+3Nvtvs8py8dcUVi9aHqsVS9NLYsFVHg8iF11Xl4H9ysU7tWkJB68JtLxxK8BivewQjtrOy3Ukp2FWyjohwIAAAA=" },
  { name: "AVIF", where: "Newer websites", type: "image/avif", sample: "AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAAD5bWV0YQAAAAAAAAAvaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAFBpY3R1cmVIYW5kbGVyAAAAAA5waXRtAAAAAAABAAAAHmlsb2MAAAAARAAAAQABAAAAAQAAASEAAAAgAAAAKGlpbmYAAAAAAAEAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAAGppcHJwAAAAS2lwY28AAAAUaXNwZQAAAAAAAABAAAAAQAAAABBwaXhpAAAAAAMICAgAAAAMYXYxQ4EADAAAAAATY29scm5jbHgAAgACAAIAAAAAF2lwbWEAAAAAAAAAAQABBAECgwQAAAAobWRhdAoGGBV//bAIMhYdwAAAWDhgABXVDLUlgHqL7ylyW6GA" },
  { name: "HEIC", where: "iPhone photos", type: "image/heic", sample: "AAAAGGZ0eXBoZWljAAAAAG1pZjFoZWljAAABUW1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAHBpY3QAAAAAAAAAAAAAAAAAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABcQAAADIAAAAjaWluZgAAAAAAAQAAABVpbmZlAgAAAAABAABodmMxAAAAANVpcHJwAAAAtmlwY28AAAB3aHZjQwEDcAAAAJAAAAAAAB7wAPz9+PgAAA8DoAABABhAAQwB//8DcAAAAwCQAAADAAADAB66AkChAAEAKkIBAQNwAAADAJAAAAMAAAMAHqAggQWW6kkyubgQEDAgAAADACAAAAMDIaIAAQAHRAHBcrAiQAAAABRpc3BlAAAAAAAAAEAAAABAAAAAE2NvbHJuY2x4AAEADQAGgAAAABBwaXhpAAAAAAMICAgAAAAXaXBtYQAAAAAAAAABAAEEgQIDBAAAADptZGF0AAAALigBrwtg+wpoKYn5jeeMlxR1Bte35S2OAcJfuoH0I7xSqWm3d61P/H5TD/Ls60A=" },
  { name: "JPEG XL", where: "Photo archives", type: "image/jxl", sample: "/wpPBgAViAYA4AHpU/gSxmZ7YZAwAaBAjICEMgzDWheveSCRR0Dx/gMkrCgAGEhv/xlzhOIGGOz+HS4UR7yeCxBRFRAZQAcRksxUBSMOAJZFmi25UfynsE2Fi8a88aIvmj+Wt71LObVwhgNT+45fgFrFyeHAdzzYO/ALhMCAl+NKEgA=" },
];

export interface VideoResult {
  plays: Answer;
  /** True when the graphics chip does the work, which is what keeps 4K smooth and saves battery. */
  hardware: boolean;
  makes: Answer;
  records: Answer;
}
export interface SoundResult {
  plays: Answer;
  makes: Answer;
  records: Answer;
}
export interface PictureResult {
  opens: Answer;
  saves: Answer;
}

export interface CodecReport {
  video: VideoResult[];
  sound: SoundResult[];
  pictures: PictureResult[];
}

export const plays = (element: Pick<HTMLMediaElement, "canPlayType">, mime: string | string[]): Answer => {
  const answers = [mime].flat().map((type) => element.canPlayType(type));
  return answers.includes("probably") ? "yes" : answers.includes("maybe") ? "maybe" : "no";
};

export const records = (types: string[] | undefined): Answer =>
  typeof MediaRecorder !== "undefined" && types?.some((type) => MediaRecorder.isTypeSupported(type)) ? "yes" : "no";

/** A browser that does not know a codec name may throw instead of saying no. */
const supported = async (ask: () => Promise<{ supported?: boolean }>): Promise<Answer> => {
  try {
    return (await ask()).supported ? "yes" : "no";
  } catch {
    return "no";
  }
};

async function testVideo(item: VideoCodec): Promise<VideoResult> {
  const element = document.createElement("video");
  const size = { width: 1920, height: 1080, framerate: 30 };
  let hardware = false;
  try {
    const info = await navigator.mediaCapabilities.decodingInfo({ type: "file", video: { contentType: item.mime, bitrate: 6_000_000, ...size } });
    hardware = info.supported && info.powerEfficient;
  } catch {
    // Not every browser can say.
  }
  return {
    plays: plays(element, item.mime),
    hardware,
    makes: item.codec && typeof VideoEncoder !== "undefined" ? await supported(() => VideoEncoder.isConfigSupported({ codec: item.codec!, bitrate: 5_000_000, ...size })) : "no",
    records: records(item.record),
  };
}

async function testSound(item: SoundCodec): Promise<SoundResult> {
  return {
    plays: plays(document.createElement("audio"), item.mime),
    makes: item.plain ? "yes" : item.codec && typeof AudioEncoder !== "undefined" ? await supported(() => AudioEncoder.isConfigSupported({ codec: item.codec!, sampleRate: 48_000, numberOfChannels: 2, bitrate: 128_000 })) : "no",
    records: records(item.record),
  };
}

async function testPicture(item: PictureFormat): Promise<PictureResult> {
  let opens: Answer = "yes";
  if (item.sample) {
    const image = new Image();
    image.src = `data:${item.type};base64,${item.sample}`;
    opens = await image.decode().then(
      () => (image.naturalWidth === 64 ? "yes" : "no"),
      () => "no" as const,
    );
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 8;
  // A browser that cannot write the type hands back a PNG.
  const saved = await new Promise<string | undefined>((resolve) => canvas.toBlob((blob) => resolve(blob?.type), item.type));
  return { opens, saves: saved === item.type ? "yes" : "no" };
}

export async function testBrowser(): Promise<CodecReport> {
  const [video, sound, pictures] = await Promise.all([Promise.all(VIDEO_CODECS.map(testVideo)), Promise.all(SOUND_CODECS.map(testSound)), Promise.all(PICTURE_FORMATS.map(testPicture))]);
  return { video, sound, pictures };
}

/** The results as plain text, to paste into a bug report. */
export function reportText(report: CodecReport, browser: string): string {
  const line = (name: string, parts: Record<string, string>) => `${name}: ${Object.entries(parts).map(([key, value]) => `${key} ${value}`).join(", ")}`;
  return [
    "Browser codec test, cutmoor.com/tools/codec-test",
    browser,
    "",
    "Video at 1920 x 1080, 30 fps",
    ...report.video.map((row, index) => line(VIDEO_CODECS[index].name, { plays: `${row.plays}${row.hardware ? " (graphics chip)" : ""}`, makes: row.makes, records: row.records })),
    "",
    "Sound",
    ...report.sound.map((row, index) => line(SOUND_CODECS[index].name, { ...row })),
    "",
    "Pictures",
    ...report.pictures.map((row, index) => line(PICTURE_FORMATS[index].name, { ...row })),
  ].join("\n");
}
