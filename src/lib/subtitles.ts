/**
 * Subtitle conversion. These functions are deliberately small and pure so the
 * subtitle tool can run without ffmpeg, and so the same code can be tested.
 */

type SubtitleFormat = "vtt" | "srt";

type Timecode = {
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
};

type TimingLine = {
  leading: string;
  start: Timecode;
  arrow: string;
  end: Timecode;
  trailing: string;
};

// WebVTT permits MM:SS.mmm as well as HH:MM:SS.mmm. SRT normally uses commas,
// but accepting either separator keeps conversion tolerant of common files.
const TIMESTAMP_SOURCE = String.raw`(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})`;
const TIMING_LINE = new RegExp(
  String.raw`^(\s*)${TIMESTAMP_SOURCE}(\s+-->\s+)${TIMESTAMP_SOURCE}(.*)$`,
);

/**
 * The text of a subtitle file. Most are UTF-8. Older Windows programs saved UTF-16, or one byte for each Western
 * European letter (Windows-1252), which turns é and € into question marks when it is read as UTF-8.
 */
export function decodeSubtitles(bytes: ArrayBuffer): string {
  const [first, second] = new Uint8Array(bytes);
  if (first === 0xff && second === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (first === 0xfe && second === 0xff) return new TextDecoder("utf-16be").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    // Not clean UTF-8. If most of the special letters are readable all the same, it is UTF-8 with a little damage.
    const text = new TextDecoder().decode(bytes);
    const broken = text.match(/\uFFFD/g)?.length ?? 0;
    const readable = text.match(/[^\0-\x7F\uFFFD]/g)?.length ?? 0;
    return readable > broken ? text : new TextDecoder("windows-1252").decode(bytes);
  }
}

function normalizeNewlines(input: string): string {
  return input.replace(/\r\n?/g, "\n");
}

function parseTimingLine(line: string): TimingLine | null {
  const match = TIMING_LINE.exec(line);
  if (!match) return null;

  return {
    leading: match[1],
    start: {
      hours: Number(match[2] ?? 0),
      minutes: Number(match[3]),
      seconds: Number(match[4]),
      milliseconds: Number(match[5]),
    },
    arrow: match[6],
    end: {
      hours: Number(match[7] ?? 0),
      minutes: Number(match[8]),
      seconds: Number(match[9]),
      milliseconds: Number(match[10]),
    },
    trailing: match[11],
  };
}

function shiftTimecode(time: Timecode, offsetMs: number): Timecode {
  const totalMs = Math.max(
    0,
    time.hours * 3_600_000 +
      time.minutes * 60_000 +
      time.seconds * 1_000 +
      time.milliseconds +
      offsetMs,
  );

  return {
    hours: Math.floor(totalMs / 3_600_000),
    minutes: Math.floor(totalMs / 60_000) % 60,
    seconds: Math.floor(totalMs / 1_000) % 60,
    milliseconds: totalMs % 1_000,
  };
}

function formatTimecode(time: Timecode, separator: "." | ","): string {
  return `${String(time.hours).padStart(2, "0")}:${String(time.minutes).padStart(2, "0")}:${String(time.seconds).padStart(2, "0")}${separator}${String(time.milliseconds).padStart(3, "0")}`;
}

function renderTimingLine(timing: TimingLine, separator: "." | ",", offsetMs = 0): string {
  return `${timing.leading}${formatTimecode(shiftTimecode(timing.start, offsetMs), separator)}${timing.arrow}${formatTimecode(shiftTimecode(timing.end, offsetMs), separator)}${timing.trailing}`;
}

function isVttMetadataBlock(block: string[]): boolean {
  const firstLine = block[0]?.trimStart() ?? "";
  return /^(?:WEBVTT|NOTE|STYLE|REGION)(?:\s|$)/.test(firstLine);
}

function findCueTimingIndex(block: string[], format: SubtitleFormat): number | null {
  if (parseTimingLine(block[0] ?? "")) return 0;
  if (block.length < 2 || !parseTimingLine(block[1])) return null;

  const identifier = block[0].trim();
  if (!identifier) return null;
  if (format === "srt" && !/^\d+$/.test(identifier)) return null;
  return 1;
}

/** Transform cue blocks without treating timestamp-like cue text as timing. */
function mapSubtitleBlocks(
  input: string,
  format: SubtitleFormat,
  transform: (block: string[]) => string[],
): string {
  const lines = normalizeNewlines(input).split("\n");
  const output: string[] = [];
  let index = 0;

  while (index < lines.length) {
    if (!lines[index].trim()) {
      output.push(lines[index]);
      index += 1;
      continue;
    }

    let end = index + 1;
    while (end < lines.length && lines[end].trim()) end += 1;

    const block = lines.slice(index, end);
    if (format === "vtt" && isVttMetadataBlock(block)) {
      output.push(...block);
    } else {
      output.push(...transform(block));
    }
    index = end;
  }

  return output.join("\n");
}

export function srtToVtt(input: string): string {
  const normalized = normalizeNewlines(input).replace(/^\uFEFF/, "");
  const body = mapSubtitleBlocks(normalized, "srt", (block) => {
    const timingIndex = findCueTimingIndex(block, "srt");
    if (timingIndex === null) return block;

    const output = block.slice();
    // An SRT identifier is only the numeric line directly before the timing.
    if (timingIndex === 1) output.shift();
    const timing = parseTimingLine(output[0]);
    if (!timing) return block;
    output[0] = renderTimingLine(timing, ".");
    return output;
  })
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return `WEBVTT\n\n${body}\n`;
}

export function vttToSrt(input: string): string {
  const normalized = normalizeNewlines(input).replace(/^\uFEFF/, "");
  const cues: string[] = [];

  mapSubtitleBlocks(normalized, "vtt", (block) => {
    const timingIndex = findCueTimingIndex(block, "vtt");
    if (timingIndex === null) return [];

    const timing = parseTimingLine(block[timingIndex]);
    if (!timing) return [];
    const text = block.slice(timingIndex + 1).join("\n");
    if (!text.trim()) return [];

    // SRT has no representation for WebVTT cue settings.
    cues.push(`${cues.length + 1}\n${renderTimingLine({ ...timing, trailing: "" }, ",")}\n${text}`);
    return [];
  });

  return `${cues.join("\n\n")}\n`;
}

export function shiftSubtitles(input: string, offsetSeconds: number): string {
  const offsetMs = Math.round(offsetSeconds * 1000);
  const format = detectSubtitleFormat(input);

  return mapSubtitleBlocks(input, format, (block) => {
    const timingIndex = findCueTimingIndex(block, format);
    if (timingIndex === null) return block;

    const timing = parseTimingLine(block[timingIndex]);
    if (!timing) return block;
    const output = block.slice();
    output[timingIndex] = renderTimingLine(timing, format === "srt" ? "," : ".", offsetMs);
    return output;
  });
}

export function looksLikeVtt(input: string): boolean {
  return /^\uFEFF?WEBVTT/.test(input.trimStart());
}

export function detectSubtitleFormat(input: string): "vtt" | "srt" {
  return looksLikeVtt(input) ? "vtt" : "srt";
}
