/**
 * Reading and removing common hidden data inside picture files: camera make and model, date, GPS location, serial
 * numbers, editing software, comments, private application chunks and identifying ICC profiles. JPEG, PNG and WebP
 * can be cleaned without re-encoding when their containers are well formed. Damaged or unsupported containers return
 * null so callers can redraw them instead. ICC profiles are deliberately removed, so colours may render differently.
 */

export type MetaKind = "jpeg" | "png" | "webp" | "other";

export interface Finding {
  label: string;
  value: string;
  /** "high" for things that identify a place, a person or their device; "low" for the rest. */
  risk: "high" | "low";
}

export interface Inspection {
  kind: MetaKind;
  findings: Finding[];
  /** EXIF orientation (1 to 8), 1 when absent. */
  orientation: number;
  /** True when the file carries any metadata block this module would remove. */
  hasMetadata: boolean;
}

export function sniffKind(bytes: Uint8Array): MetaKind {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  if (bytes.length > 12 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return "webp";
  return "other";
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  let out = "";
  for (let i = start; i < Math.min(bytes.length, start + length); i += 1) out += String.fromCharCode(bytes[i]);
  return out;
}

function hasAscii(bytes: Uint8Array, start: number, value: string): boolean {
  return start >= 0 && start + value.length <= bytes.length && ascii(bytes, start, value.length) === value;
}

// ---- JPEG segments --------------------------------------------------------------------------------------

interface Segment {
  marker: number;
  /** Offset of the 0xFF that starts the marker. */
  start: number;
  /** Offset just after the segment's last byte. */
  end: number;
}

interface JpegParse {
  segments: Segment[];
  imageEnd: number;
  valid: boolean;
  error: string | null;
}

/** Parse every marker outside entropy-coded data. A clean result requires a complete scan and an EOI marker. */
function jpegSegments(bytes: Uint8Array): JpegParse {
  const segments: Segment[] = [];
  let offset = 2;
  let inScan = false;
  let sawScan = false;
  const fail = (error: string): JpegParse => ({ segments, imageEnd: bytes.length, valid: false, error });

  while (offset < bytes.length) {
    // Native indexOf avoids walking the entropy-coded image one byte at a time.
    const start = bytes.indexOf(0xff, offset);
    if (start < 0) return fail(inScan ? "The JPEG is missing its end marker." : "The JPEG marker stream is malformed.");
    if (!inScan) {
      for (let i = offset; i < start; i += 1) {
        if (bytes[i] !== 0xff) return fail("The JPEG has unexpected bytes outside its image scan.");
      }
    }

    let markerAt = start;
    while (markerAt < bytes.length && bytes[markerAt] === 0xff) markerAt += 1;
    if (markerAt >= bytes.length) return fail("The JPEG ends with an incomplete marker.");
    // Keep marker fill bytes in the surrounding gap, so signatures always begin immediately after one 0xFF.
    const markerStart = markerAt - 1;
    const marker = bytes[markerAt];
    if (marker === 0x00) {
      if (!inScan) return fail("The JPEG has a stuffed byte outside its image scan.");
      offset = markerAt + 1;
      continue;
    }
    if (marker >= 0xd0 && marker <= 0xd7) {
      offset = markerAt + 1;
      continue;
    }
    if (marker === 0xd9) {
      if (!sawScan) return fail("The JPEG has no complete image scan.");
      return { segments, imageEnd: markerAt + 1, valid: true, error: null };
    }
    if (marker === 0xd8) return fail("The JPEG contains an unexpected start marker.");
    if (marker === 0x01) {
      segments.push({ marker, start: markerStart, end: markerAt + 1 });
      inScan = false;
      offset = markerAt + 1;
      continue;
    }
    if (markerAt + 3 > bytes.length) return fail("The JPEG has a truncated segment.");
    const length = (bytes[markerAt + 1] << 8) | bytes[markerAt + 2];
    if (length < 2) return fail("The JPEG has a segment with an invalid length.");
    const end = markerAt + 1 + length;
    if (end > bytes.length) return fail("The JPEG has a truncated segment.");
    segments.push({ marker, start: markerStart, end });
    if (marker === 0xda) {
      sawScan = true;
      inScan = true;
    } else {
      inScan = false;
    }
    offset = end;
  }
  return fail("The JPEG is missing its end marker.");
}

const EXIF_SIGNATURE = "Exif\0\0";
const XMP_SIGNATURE = "http://ns.adobe.com/xap/1.0/\0";
const ICC_SIGNATURE = "ICC_PROFILE\0";

const isExifSegment = (bytes: Uint8Array, s: Segment) => s.marker === 0xe1 && hasAscii(bytes, s.start + 4, EXIF_SIGNATURE);
const isXmpSegment = (bytes: Uint8Array, s: Segment) => s.marker === 0xe1 && hasAscii(bytes, s.start + 4, XMP_SIGNATURE);
const isIccSegment = (bytes: Uint8Array, s: Segment) => s.marker === 0xe2 && hasAscii(bytes, s.start + 4, ICC_SIGNATURE);

/** Keep only JFIF without a thumbnail and Adobe's colour-transform marker; all other APP data is private or metadata. */
function isSafeJpegApplicationSegment(bytes: Uint8Array, s: Segment): boolean {
  if (s.marker === 0xe0) {
    return s.end - s.start === 18 && hasAscii(bytes, s.start + 4, "JFIF\0") && bytes[s.start + 16] === 0 && bytes[s.start + 17] === 0;
  }
  return s.marker === 0xee && s.end - s.start === 16 && hasAscii(bytes, s.start + 4, "Adobe\0");
}

function shouldDropJpegSegment(bytes: Uint8Array, s: Segment): boolean {
  if (s.marker === 0xfe) return true;
  return s.marker >= 0xe0 && s.marker <= 0xef && !isSafeJpegApplicationSegment(bytes, s);
}

// ---- EXIF (TIFF) reading --------------------------------------------------------------------------------

const TYPE_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

interface Entry {
  tag: number;
  type: number;
  count: number;
  /** Absolute offset of the value bytes inside the TIFF block. */
  valueOffset: number;
}

class Tiff {
  readonly view: DataView;
  readonly little: boolean;
  constructor(readonly bytes: Uint8Array, readonly base: number) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    this.little = ascii(bytes, base, 2) === "II";
  }
  u16(at: number) {
    return this.view.getUint16(at, this.little);
  }
  u32(at: number) {
    return this.view.getUint32(at, this.little);
  }
  /** The entries of the IFD at `offset` (relative to the TIFF header). Bad offsets give an empty list. */
  ifd(offset: number): Entry[] {
    const at = this.base + offset;
    if (offset < 8 || at + 2 > this.bytes.length) return [];
    const count = this.u16(at);
    const entries: Entry[] = [];
    for (let i = 0; i < count && at + 2 + (i + 1) * 12 <= this.bytes.length; i += 1) {
      const entry = at + 2 + i * 12;
      const type = this.u16(entry + 2);
      const n = this.u32(entry + 4);
      const size = (TYPE_SIZE[type] ?? 1) * n;
      const valueOffset = size <= 4 ? entry + 8 : this.base + this.u32(entry + 8);
      if (valueOffset + size > this.bytes.length) continue;
      entries.push({ tag: this.u16(entry), type, count: n, valueOffset });
    }
    return entries;
  }
  text(entry: Entry): string {
    return ascii(this.bytes, entry.valueOffset, entry.count).replace(/\0+$/, "").trim();
  }
  number(entry: Entry, index = 0): number {
    if (entry.type === 3) return this.u16(entry.valueOffset + index * 2);
    if (entry.type === 4) return this.u32(entry.valueOffset + index * 4);
    if (entry.type === 5) {
      const den = this.u32(entry.valueOffset + index * 8 + 4);
      return den === 0 ? 0 : this.u32(entry.valueOffset + index * 8) / den;
    }
    return this.bytes[entry.valueOffset + index];
  }
}

function degrees(tiff: Tiff, entry: Entry | undefined, ref: Entry | undefined): number | null {
  if (!entry || entry.type !== 5 || entry.count < 3) return null;
  const value = tiff.number(entry, 0) + tiff.number(entry, 1) / 60 + tiff.number(entry, 2) / 3600;
  const side = ref ? tiff.text(ref).toUpperCase() : "";
  return side === "S" || side === "W" ? -value : value;
}

/** What one EXIF segment says, or null when its TIFF data cannot be read. */
function readExif(bytes: Uint8Array, segment: Segment): { findings: Finding[]; orientation: number } | null {
  const tiffBase = segment.start + 10;
  if (tiffBase + 8 > segment.end) return null;
  const order = ascii(bytes, tiffBase, 2);
  if (order !== "II" && order !== "MM") return null;
  const tiff = new Tiff(bytes, tiffBase);
  if (tiff.u16(tiffBase + 2) !== 42) return null;
  const findings: Finding[] = [];
  let orientation = 1;

  const ifd0 = tiff.ifd(tiff.u32(tiffBase + 4));
  const get = (list: Entry[], tag: number) => list.find((entry) => entry.tag === tag);
  const add = (label: string, value: string, risk: Finding["risk"]) => {
    if (value) findings.push({ label, value, risk });
  };

  const make = get(ifd0, 0x010f);
  const model = get(ifd0, 0x0110);
  const device = [make && tiff.text(make), model && tiff.text(model)].filter(Boolean).join(" ");
  add("Camera or phone", device, "high");
  const software = get(ifd0, 0x0131);
  if (software) add("Software", tiff.text(software), "low");
  const artist = get(ifd0, 0x013b);
  if (artist) add("Author", tiff.text(artist), "high");
  const copyright = get(ifd0, 0x8298);
  if (copyright) add("Copyright note", tiff.text(copyright), "low");
  const orient = get(ifd0, 0x0112);
  if (orient) {
    const value = tiff.number(orient);
    if (Number.isInteger(value) && value >= 1 && value <= 8) orientation = value;
  }
  const taken = get(ifd0, 0x0132);

  const exifPointer = get(ifd0, 0x8769);
  if (exifPointer) {
    const exif = tiff.ifd(tiff.number(exifPointer));
    const original = get(exif, 0x9003);
    add("Date and time taken", original ? tiff.text(original) : taken ? tiff.text(taken) : "", "low");
    const lens = get(exif, 0xa434);
    if (lens) add("Lens", tiff.text(lens), "low");
    for (const [tag, label] of [[0xa431, "Camera serial number"], [0xa435, "Lens serial number"], [0xa430, "Owner name"]] as const) {
      const entry = get(exif, tag);
      if (entry) add(label, tiff.text(entry), "high");
    }
  } else if (taken) {
    add("Date and time taken", tiff.text(taken), "low");
  }

  const gpsPointer = get(ifd0, 0x8825);
  if (gpsPointer) {
    const gps = tiff.ifd(tiff.number(gpsPointer));
    const lat = degrees(tiff, get(gps, 2), get(gps, 1));
    const lon = degrees(tiff, get(gps, 4), get(gps, 3));
    if (lat !== null && lon !== null) add("GPS location", `${lat.toFixed(5)}, ${lon.toFixed(5)}`, "high");
    else if (gps.length > 0) add("GPS data", "present", "high");
    const altitude = get(gps, 6);
    if (altitude) add("Altitude", `${tiff.number(altitude).toFixed(0)} m`, "low");
  }
  return { findings, orientation };
}

function inspectJpeg(bytes: Uint8Array, parsed: JpegParse): Pick<Inspection, "findings" | "orientation" | "hasMetadata"> {
  const findings: Finding[] = [];
  let orientation = 1;
  let hasMetadata = false;

  for (const segment of parsed.segments) {
    if (isExifSegment(bytes, segment)) {
      hasMetadata = true;
      const read = readExif(bytes, segment);
      if (read) {
        findings.push(...read.findings);
        orientation = read.orientation;
      } else {
        findings.push({ label: "EXIF data", value: "present but malformed; removed for privacy", risk: "high" });
      }
    } else if (isXmpSegment(bytes, segment)) {
      hasMetadata = true;
      findings.push({ label: "XMP data", value: "editing history and tags", risk: "low" });
    } else if (isIccSegment(bytes, segment)) {
      hasMetadata = true;
      findings.push({ label: "Colour profile (ICC)", value: "may identify the profile owner; removed for privacy", risk: "high" });
    } else if (segment.marker === 0xed) {
      hasMetadata = true;
      findings.push({ label: "IPTC / Photoshop data", value: "captions and keywords", risk: "low" });
    } else if (segment.marker === 0xfe) {
      hasMetadata = true;
      findings.push({ label: "Comment", value: ascii(bytes, segment.start + 4, Math.min(80, segment.end - segment.start - 4)).trim(), risk: "low" });
    } else if (shouldDropJpegSegment(bytes, segment)) {
      hasMetadata = true;
      findings.push({ label: `Private application data (APP${segment.marker - 0xe0})`, value: "removed for privacy", risk: "low" });
    }
  }
  if (!parsed.valid) findings.push({ label: "Malformed JPEG container", value: parsed.error ?? "cannot be cleaned in place", risk: "high" });
  return { findings, orientation, hasMetadata };
}

// ---- PNG and WebP containers ---------------------------------------------------------------------------

const PNG_META_CHUNKS = new Set(["tEXt", "iTXt", "zTXt", "eXIf", "tIME", "iCCP"]);
const WEBP_IMAGE_CHUNKS = new Set(["VP8 ", "VP8L", "VP8X", "ALPH", "ANIM", "ANMF"]);
const WEBP_META_CHUNKS = new Set(["EXIF", "XMP ", "ICCP"]);
const WEBP_FRAME_CHUNKS = new Set(["ALPH", "VP8 ", "VP8L"]);

interface Chunk {
  type: string;
  start: number;
  end: number;
  dataStart: number;
  dataEnd: number;
}

interface ChunkParse {
  chunks: Chunk[];
  valid: boolean;
  error: string | null;
}

function parsePng(bytes: Uint8Array): ChunkParse {
  const chunks: Chunk[] = [];
  const fail = (error: string): ChunkParse => ({ chunks, valid: false, error });
  if (bytes.length < 8 || !hasAscii(bytes, 0, "\x89PNG\r\n\x1a\n")) return fail("The PNG signature is incomplete.");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 8;
  while (offset < bytes.length) {
    if (offset + 12 > bytes.length) return fail("The PNG has a truncated chunk header.");
    const length = view.getUint32(offset);
    const type = ascii(bytes, offset + 4, 4);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    const end = dataEnd + 4;
    if (end > bytes.length) return fail("The PNG has a truncated chunk.");
    if (chunks.length === 0 && (type !== "IHDR" || length !== 13)) return fail("The PNG is missing a valid IHDR chunk.");
    chunks.push({ type, start: offset, end, dataStart, dataEnd });
    if (type === "IEND") {
      if (length !== 0) return fail("The PNG has an invalid IEND chunk.");
      if (end !== bytes.length) return fail("The PNG has trailing bytes after IEND.");
      return { chunks, valid: true, error: null };
    }
    offset = end;
  }
  return fail("The PNG is missing its IEND chunk.");
}

/** Parse RIFF-style chunks, including the mandatory zero padding after odd-sized payloads. */
function parseWebpChunkRange(bytes: Uint8Array, start: number, limit: number): ChunkParse {
  const chunks: Chunk[] = [];
  const fail = (error: string): ChunkParse => ({ chunks, valid: false, error });
  if (start < 0 || limit < start || limit > bytes.length) return fail("The WebP chunk range is invalid.");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = start;
  while (offset < limit) {
    if (offset + 8 > limit) return fail("The WebP has a truncated chunk header.");
    const size = view.getUint32(offset + 4, true);
    const dataStart = offset + 8;
    const dataEnd = dataStart + size;
    const end = dataEnd + (size & 1);
    if (dataEnd > limit || end > limit) return fail("The WebP has a truncated chunk.");
    if ((size & 1) !== 0 && bytes[dataEnd] !== 0) return fail("The WebP has non-zero data in a padding byte.");
    chunks.push({ type: ascii(bytes, offset, 4), start: offset, end, dataStart, dataEnd });
    offset = end;
  }
  return { chunks, valid: true, error: null };
}

function parseWebp(bytes: Uint8Array): ChunkParse {
  if (bytes.length < 12 || !hasAscii(bytes, 0, "RIFF") || !hasAscii(bytes, 8, "WEBP")) return { chunks: [], valid: false, error: "The WebP header is incomplete." };
  const declaredEnd = 8 + new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(4, true);
  if (declaredEnd > bytes.length) return { chunks: [], valid: false, error: "The WebP is truncated." };
  if (declaredEnd < bytes.length) return { chunks: [], valid: false, error: "The WebP has trailing bytes outside its RIFF container." };
  return parseWebpChunkRange(bytes, 12, declaredEnd);
}

/** Check the parts of the WebP structure that must survive unknown top-level chunk removal. */
function webpStructureError(bytes: Uint8Array, chunks: Chunk[]): string | null {
  const vp8x = chunks.filter((chunk) => chunk.type === "VP8X");
  if (vp8x.length > 1 || (vp8x.length === 1 && (vp8x[0].start !== 12 || vp8x[0].dataEnd - vp8x[0].dataStart !== 10))) {
    return "The WebP has an invalid VP8X chunk.";
  }
  const animations = chunks.filter((chunk) => chunk.type === "ANIM");
  if (animations.length > 1 || (animations.length === 1 && animations[0].dataEnd - animations[0].dataStart !== 6)) {
    return "The WebP has an invalid ANIM chunk.";
  }
  if (animations.length === 1 && vp8x.length === 0) return "Animated WebP data is missing its VP8X chunk.";

  let frames = 0;
  for (const chunk of chunks) {
    if (chunk.type !== "ANMF") continue;
    frames += 1;
    if (chunk.dataEnd - chunk.dataStart < 16) return "The WebP has a truncated animation frame.";
    const frame = parseWebpChunkRange(bytes, chunk.dataStart + 16, chunk.dataEnd);
    if (!frame.valid) return frame.error;
    const pictures = frame.chunks.filter((part) => part.type === "VP8 " || part.type === "VP8L");
    if (pictures.length !== 1 || frame.chunks.some((part) => !WEBP_FRAME_CHUNKS.has(part.type))) {
      return "The WebP animation frame contains unsupported or private subchunks.";
    }
  }
  const hasPicture = chunks.some((chunk) => chunk.type === "VP8 " || chunk.type === "VP8L");
  if (!hasPicture && !(animations.length === 1 && frames > 0)) return "The WebP has no supported image data.";
  return null;
}

// ---- public: inspect ------------------------------------------------------------------------------------

export function inspectMetadata(bytes: Uint8Array): Inspection {
  const kind = sniffKind(bytes);
  let findings: Finding[] = [];
  let orientation = 1;
  let hasMetadata = false;

  if (kind === "jpeg") {
    const parsed = jpegSegments(bytes);
    ({ findings, orientation, hasMetadata } = inspectJpeg(bytes, parsed));
  } else if (kind === "png") {
    const parsed = parsePng(bytes);
    for (const chunk of parsed.chunks) {
      if (!PNG_META_CHUNKS.has(chunk.type)) continue;
      hasMetadata = true;
      if (chunk.type === "iCCP") {
        findings.push({ label: "Colour profile (ICC)", value: "may identify the profile owner; removed for privacy", risk: "high" });
        continue;
      }
      const label = chunk.type === "tIME" ? "Last-changed time" : chunk.type === "eXIf" ? "EXIF data" : "Text note";
      findings.push({
        label,
        value: chunk.type === "tEXt" ? ascii(bytes, chunk.dataStart, Math.min(60, chunk.dataEnd - chunk.dataStart)).replace(/\0/g, ": ") : "present",
        risk: chunk.type === "eXIf" ? "high" : "low",
      });
    }
    if (!parsed.valid) findings.push({ label: "Malformed PNG container", value: parsed.error ?? "cannot be cleaned in place", risk: "high" });
  } else if (kind === "webp") {
    const parsed = parseWebp(bytes);
    const seen = new Set<string>();
    for (const chunk of parsed.chunks) {
      seen.add(chunk.type);
      if (WEBP_META_CHUNKS.has(chunk.type)) {
        hasMetadata = true;
        findings.push({
          label: chunk.type === "EXIF" ? "EXIF data" : chunk.type === "XMP " ? "XMP data" : "Colour profile (ICC)",
          value: chunk.type === "ICCP" ? "may identify the profile owner; removed for privacy" : "present",
          risk: chunk.type === "EXIF" || chunk.type === "ICCP" ? "high" : "low",
        });
      } else if (!WEBP_IMAGE_CHUNKS.has(chunk.type)) {
        hasMetadata = true;
        findings.push({ label: "Private or unknown WebP chunk", value: chunk.type, risk: "low" });
      }
    }
    const vp8x = parsed.chunks.find((chunk) => chunk.type === "VP8X");
    if (vp8x) {
      const flags = bytes[vp8x.dataStart];
      for (const [flag, label] of [[0x20, "Colour profile (ICC)"], [0x08, "EXIF data"], [0x04, "XMP data"]] as const) {
        const type = label === "Colour profile (ICC)" ? "ICCP" : label === "EXIF data" ? "EXIF" : "XMP ";
        if ((flags & flag) !== 0 && !seen.has(type)) {
          hasMetadata = true;
          findings.push({ label, value: "declared by the container; removed for privacy", risk: label === "Colour profile (ICC)" ? "high" : label === "EXIF data" ? "high" : "low" });
        }
      }
    }
    const structureError = parsed.valid ? webpStructureError(bytes, parsed.chunks) : parsed.error;
    if (structureError) findings.push({ label: "Malformed WebP container", value: structureError, risk: "high" });
  }
  return { kind, findings, orientation, hasMetadata };
}

// ---- public: strip --------------------------------------------------------------------------------------

/** A small EXIF block that holds only the orientation, so a rotated phone photo still shows upright after cleaning. */
export function orientationOnlyExif(orientation: number): Uint8Array {
  const value = Number.isFinite(orientation) ? Math.min(8, Math.max(1, Math.trunc(orientation))) : 1;
  const out = new Uint8Array(10 + 8 + 2 + 12 + 4);
  out.set([0xff, 0xe1], 0);
  const length = out.length - 2;
  out[2] = length >> 8;
  out[3] = length & 0xff;
  out.set([0x45, 0x78, 0x69, 0x66, 0, 0], 4);
  const view = new DataView(out.buffer);
  const base = 10;
  out.set([0x4d, 0x4d], base);
  view.setUint16(base + 2, 42);
  view.setUint32(base + 4, 8);
  view.setUint16(base + 8, 1);
  view.setUint16(base + 10, 0x0112);
  view.setUint16(base + 12, 3);
  view.setUint32(base + 14, 1);
  view.setUint16(base + 18, value);
  view.setUint32(base + 22, 0);
  return out;
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/**
 * Remove common metadata without re-encoding. JPEG keeps only an exact orientation-only EXIF block (when needed),
 * plus plain JFIF/Adobe colour markers. PNG and WebP retain their compressed image chunks. ICC profiles and unknown
 * WebP chunks are dropped. Returns null for unsupported or malformed containers so callers can redraw instead.
 */
export function stripMetadata(bytes: Uint8Array): Uint8Array | null {
  const kind = sniffKind(bytes);
  if (kind === "jpeg") {
    const parsed = jpegSegments(bytes);
    if (!parsed.valid) return null;
    const { orientation } = inspectJpeg(bytes, parsed);
    const parts: Uint8Array[] = [bytes.subarray(0, 2)];
    if (orientation !== 1) parts.push(orientationOnlyExif(orientation));
    let cursor = 2;
    for (const segment of parsed.segments) {
      if (!shouldDropJpegSegment(bytes, segment)) continue;
      if (segment.start > cursor) parts.push(bytes.subarray(cursor, segment.start));
      cursor = Math.max(cursor, segment.end);
    }
    // Keep every scan and non-metadata marker, but never copy an unparsed tail after EOI.
    if (cursor < parsed.imageEnd) parts.push(bytes.subarray(cursor, parsed.imageEnd));
    return concat(parts);
  }
  if (kind === "png") {
    const parsed = parsePng(bytes);
    if (!parsed.valid) return null;
    const parts: Uint8Array[] = [bytes.subarray(0, 8)];
    let changed = false;
    for (const chunk of parsed.chunks) {
      if (PNG_META_CHUNKS.has(chunk.type)) {
        changed = true;
        continue;
      }
      parts.push(bytes.subarray(chunk.start, chunk.end));
    }
    return changed ? concat(parts) : bytes;
  }
  if (kind === "webp") {
    const parsed = parseWebp(bytes);
    if (!parsed.valid || webpStructureError(bytes, parsed.chunks)) return null;
    const kept: Uint8Array[] = [];
    let changed = false;
    for (const chunk of parsed.chunks) {
      if (!WEBP_IMAGE_CHUNKS.has(chunk.type)) {
        changed = true;
        continue;
      }
      const part = bytes.slice(chunk.start, chunk.end);
      if (chunk.type === "VP8X") {
        const flags = part[8] & ~(0x20 | 0x08 | 0x04); // clear ICC, EXIF and XMP flags
        if (flags !== part[8]) changed = true;
        part[8] = flags;
      }
      kept.push(part);
    }
    if (!changed) return bytes;
    const body = concat(kept);
    const out = new Uint8Array(12 + body.length);
    out.set(bytes.subarray(0, 12), 0);
    out.set(body, 12);
    new DataView(out.buffer).setUint32(4, out.length - 8, true);
    return out;
  }
  return null;
}

function sameBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false;
  for (let i = 0; i < left.length; i += 1) if (left[i] !== right[i]) return false;
  return true;
}

/** Only byte-for-byte blocks produced by orientationOnlyExif are accepted; lookalike or residual EXIF is not. */
function isGeneratedJpegOrientation(bytes: Uint8Array, segment: Segment): boolean {
  if (!isExifSegment(bytes, segment)) return false;
  const candidate = bytes.subarray(segment.start, segment.end);
  for (let orientation = 1; orientation <= 8; orientation += 1) {
    if (sameBytes(candidate, orientationOnlyExif(orientation))) return true;
  }
  return false;
}

/**
 * Independent output guard. Returns a reason when metadata, private chunks, malformed structure or trailing data remain.
 * Callers must use this before returning a supposedly clean file; an empty inspection alone is not sufficient.
 */
export function metadataRemovalError(bytes: Uint8Array): string | null {
  const kind = sniffKind(bytes);
  if (kind === "jpeg") {
    const parsed = jpegSegments(bytes);
    if (!parsed.valid) return parsed.error ?? "The JPEG is malformed.";
    let orientations = 0;
    for (const segment of parsed.segments) {
      if (isExifSegment(bytes, segment)) {
        orientations += 1;
        if (!isGeneratedJpegOrientation(bytes, segment)) return "Unexpected EXIF metadata remains in the JPEG.";
      } else if (shouldDropJpegSegment(bytes, segment)) {
        return "Metadata or private application data remains in the JPEG.";
      }
    }
    return orientations > 1 ? "More than one EXIF block remains in the JPEG." : null;
  }
  if (kind === "png") {
    const parsed = parsePng(bytes);
    if (!parsed.valid) return parsed.error ?? "The PNG is malformed.";
    return parsed.chunks.some((chunk) => PNG_META_CHUNKS.has(chunk.type)) ? "Metadata remains in the PNG." : null;
  }
  if (kind === "webp") {
    const parsed = parseWebp(bytes);
    if (!parsed.valid) return parsed.error ?? "The WebP is malformed.";
    const structureError = webpStructureError(bytes, parsed.chunks);
    if (structureError) return structureError;
    for (const chunk of parsed.chunks) {
      if (!WEBP_IMAGE_CHUNKS.has(chunk.type)) return "Metadata or a private WebP chunk remains in the output.";
      if (chunk.type === "VP8X" && (bytes[chunk.dataStart] & (0x20 | 0x08 | 0x04)) !== 0) return "WebP metadata flags remain in the output.";
    }
    return null;
  }
  return "The output format cannot be verified as metadata-free.";
}
