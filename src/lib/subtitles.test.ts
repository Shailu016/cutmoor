import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  decodeSubtitles,
  detectSubtitleFormat,
  looksLikeVtt,
  shiftSubtitles,
  srtToVtt,
  vttToSrt,
} from "./subtitles";

const SRT = `1
00:00:01,000 --> 00:00:04,000
Hello there.

2
00:00:05,500 --> 00:00:08,000
Second line.`;

const VTT = `WEBVTT

00:00:01.000 --> 00:00:04.000
Hello there.

00:00:05.500 --> 00:00:08.000
Second line.`;

describe("decodeSubtitles", () => {
  const bytes = (...values: number[]) => new Uint8Array(values).buffer;
  const utf8 = (text: string) => new TextEncoder().encode(text);

  it("reads the old Windows file from the sample files page", () => {
    const file = readFileSync(join(process.cwd(), "public", "samples", "test", "old-encoding.srt"));
    const text = decodeSubtitles(new Uint8Array(file).buffer);
    expect(text).toContain("Café, naïve, Straße");
    expect(text).toContain("“Curly quotes” cost 5 €");
    expect(srtToVtt(text)).toContain("00:00:01.000 --> 00:00:02.500\nCafé, naïve, Straße");
  });

  it("reads UTF-8, with or without its mark, in any alphabet", () => {
    expect(decodeSubtitles(new Uint8Array(utf8("Café, नमस्ते, 字幕")).buffer)).toBe("Café, नमस्ते, 字幕");
    expect(decodeSubtitles(new Uint8Array([0xef, 0xbb, 0xbf, ...utf8("1")]).buffer)).toBe("1");
    expect(decodeSubtitles(bytes())).toBe("");
  });

  it("reads UTF-16 in both byte orders", () => {
    expect(decodeSubtitles(bytes(0xff, 0xfe, 0xe9, 0x00, 0x31, 0x00))).toBe("é1");
    expect(decodeSubtitles(bytes(0xfe, 0xff, 0x00, 0xe9, 0x00, 0x31))).toBe("é1");
  });

  it("does not take UTF-8 with one damaged letter for an old Windows file", () => {
    expect(decodeSubtitles(new Uint8Array([...utf8("Café, naïve "), 0xe9]).buffer)).toBe("Café, naïve \uFFFD");
  });
});

describe("srtToVtt", () => {
  it("adds the WEBVTT header and dot separators", () => {
    const output = srtToVtt(SRT);
    expect(output.startsWith("WEBVTT\n\n")).toBe(true);
    expect(output).toContain("00:00:01.000 --> 00:00:04.000");
    expect(output).not.toContain("00:00:01,000");
  });

  it("removes SRT cue numbers", () => {
    const output = srtToVtt(SRT);
    expect(output).not.toMatch(/^1$/m);
    expect(output).toContain("Hello there.");
  });

  it("preserves numeric cue text and only rewrites the actual timing line", () => {
    const input = `1
00:00:01,000 --> 00:00:02,000
1984
00:00:03,000 --> 00:00:04,000

2
00:00:05,000 --> 00:00:06,000
42`;

    expect(srtToVtt(input)).toBe(`WEBVTT

00:00:01.000 --> 00:00:02.000
1984
00:00:03,000 --> 00:00:04,000

00:00:05.000 --> 00:00:06.000
42
`);
  });

  it("leaves timestamps embedded in cue text unchanged", () => {
    const input = `1
00:00:01,000 --> 00:00:02,000
Recorded at 00:00:01,500.`;

    expect(srtToVtt(input)).toContain("Recorded at 00:00:01,500.");
  });

  it("handles CRLF input and a BOM", () => {
    const output = srtToVtt(`\uFEFF1\r\n00:00:01,000 --> 00:00:02,000\r\nHi\r\n`);
    expect(output).toContain("00:00:01.000 --> 00:00:02.000");
    expect(output).toContain("Hi");
    expect(output).not.toContain("\r");
  });
});

describe("vttToSrt", () => {
  it("drops the header and uses commas", () => {
    const output = vttToSrt(VTT);
    expect(output.startsWith("1\n")).toBe(true);
    expect(output).toContain("00:00:01,000 --> 00:00:04,000");
    expect(output).not.toContain("WEBVTT");
  });

  it("renumbers cues", () => {
    const output = vttToSrt(VTT);
    expect(output).toContain("1\n00:00:01");
    expect(output).toContain("2\n00:00:05");
  });

  it("normalizes hourless timestamps to SRT hours, minutes, seconds, and milliseconds", () => {
    const input = `WEBVTT

00:01.000 --> 00:02.250
First.

01:02.003 --> 59:59.999
Second.`;

    expect(vttToSrt(input)).toBe(`1
00:00:01,000 --> 00:00:02,250
First.

2
00:01:02,003 --> 00:59:59,999
Second.
`);
  });

  it("removes identifiers and settings without changing numeric or timestamp-like cue text", () => {
    const input = `WEBVTT

intro
00:01.000 --> 00:02.250 align:start position:10%
2024
Literal 00:03.000.
00:04.000 --> 00:05.000

7
01:02.003 --> 01:03.004
42`;

    expect(vttToSrt(input)).toBe(`1
00:00:01,000 --> 00:00:02,250
2024
Literal 00:03.000.
00:04.000 --> 00:05.000

2
00:01:02,003 --> 00:01:03,004
42
`);
  });

  it("strips cue settings SRT cannot represent", () => {
    const input = `WEBVTT

00:00:01.000 --> 00:00:02.000 align:start position:10%
Hello.`;
    const output = vttToSrt(input);
    expect(output).toContain("00:00:01,000 --> 00:00:02,000");
    expect(output).not.toContain("align:");
  });

  it("ignores NOTE blocks", () => {
    const input = `WEBVTT

NOTE this is a comment

00:00:01.000 --> 00:00:02.000
Kept.`;
    const output = vttToSrt(input);
    expect(output).not.toContain("comment");
    expect(output).toContain("Kept.");
  });

  it("ignores WebVTT metadata but preserves the same words in cue text", () => {
    const input = `WEBVTT - Example

REGION
id:fred
width:40%

STYLE
::cue { color: lime; }

NOTE not a cue
00:01.000 --> 00:02.000

00:01.000 --> 00:02.000
WEBVTT and NOTE are body text.`;

    expect(vttToSrt(input)).toBe(`1
00:00:01,000 --> 00:00:02,000
WEBVTT and NOTE are body text.
`);
  });

  it("handles CRLF input and a BOM", () => {
    const output = vttToSrt(`\uFEFFWEBVTT\r\n\r\n00:01.000 --> 00:02.000\r\nHi\r\n`);
    expect(output).toBe("1\n00:00:01,000 --> 00:00:02,000\nHi\n");
  });
});

describe("detectSubtitleFormat", () => {
  it("recognizes VTT", () => {
    expect(detectSubtitleFormat(VTT)).toBe("vtt");
    expect(looksLikeVtt("\uFEFFWEBVTT\n\n")).toBe(true);
  });

  it("defaults to SRT", () => {
    expect(detectSubtitleFormat(SRT)).toBe("srt");
    expect(looksLikeVtt(SRT)).toBe(false);
  });
});

describe("shiftSubtitles", () => {
  it("moves cues later and keeps SRT comma separators", () => {
    const output = shiftSubtitles(SRT, 1.5);
    expect(output).toContain("00:00:02,500 --> 00:00:05,500");
    expect(output).not.toContain("00:00:02.500");
  });

  it("moves cues earlier", () => {
    const output = shiftSubtitles(SRT, -1);
    expect(output).toContain("00:00:00,000 --> 00:00:03,000");
  });

  it("clamps at zero", () => {
    const output = shiftSubtitles(SRT, -10);
    expect(output).toContain("00:00:00,000 --> 00:00:00,000");
  });

  it("keeps WebVTT dot separators", () => {
    const output = shiftSubtitles(VTT, 1.5);
    expect(output).toContain("00:00:02.500 --> 00:00:05.500");
    expect(output).not.toContain("00:00:02,500");
  });

  it("round-trips shifted SRT through VTT without changing its format or timing", () => {
    const shifted = shiftSubtitles(SRT, 1.5);
    expect(vttToSrt(srtToVtt(shifted))).toBe(`${shifted}\n`);
  });

  it.each([
    { time: "00:00:59,999", offset: 0.001, expected: "00:01:00,000" },
    { time: "00:59:59,999", offset: 0.001, expected: "01:00:00,000" },
    { time: "01:59:59,999", offset: 0.001, expected: "02:00:00,000" },
    { time: "99:59:59,999", offset: 0.001, expected: "100:00:00,000" },
    { time: "00:00:01,000", offset: -0.001, expected: "00:00:00,999" },
    { time: "00:00:00,001", offset: -0.002, expected: "00:00:00,000" },
    { time: "00:00:01,250", offset: 0.0006, expected: "00:00:01,251" },
  ])("shifts $time by $offset seconds to $expected using integer milliseconds", ({ time, offset, expected }) => {
    const input = `${time} --> ${time}\nText.`;
    expect(shiftSubtitles(input, offset)).toBe(`${expected} --> ${expected}\nText.`);
  });

  it("supports hourless VTT, preserves settings, and leaves hourless cue text alone", () => {
    const input = `\uFEFFWEBVTT\r\n\r\nintro\r\n00:59.999 --> 01:00.000 align:start position:10%\r\n00:01.000 --> 00:02.000\r\n`;

    expect(shiftSubtitles(input, 0.001)).toBe(`\uFEFFWEBVTT

intro
00:01:00.000 --> 00:01:00.001 align:start position:10%
00:01.000 --> 00:02.000
`);
  });

  it("rewrites only SRT cue timing lines, not identifiers or cue bodies", () => {
    const input = `1
00:00:01,000 --> 00:00:02,000
Literal 00:00:01,000.
00:00:03,000 --> 00:00:04,000

2
00:00:05,000 --> 00:00:06,000
2024`;

    expect(shiftSubtitles(input, 1)).toBe(`1
00:00:02,000 --> 00:00:03,000
Literal 00:00:01,000.
00:00:03,000 --> 00:00:04,000

2
00:00:06,000 --> 00:00:07,000
2024`);
  });

  it("does not shift timing-looking lines inside WebVTT metadata", () => {
    const input = `WEBVTT

NOTE example
00:01.000 --> 00:02.000

STYLE
::cue { color: lime; }

cue-id
00:01.000 --> 00:02.000
00:03.000 --> 00:04.000`;

    expect(shiftSubtitles(input, 1)).toBe(`WEBVTT

NOTE example
00:01.000 --> 00:02.000

STYLE
::cue { color: lime; }

cue-id
00:00:02.000 --> 00:00:03.000
00:03.000 --> 00:04.000`);
  });
});
