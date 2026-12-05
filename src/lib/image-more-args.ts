/** Layout and pixel arithmetic for the later picture tools. Pure functions, so each can be unit-tested. */

export interface Size {
  width: number;
  height: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The scale that keeps a canvas within the area every browser can paint. */
export function canvasScale(width: number, height: number, maxEdge = Infinity): number {
  return Math.min(1, maxEdge / Math.max(width, height), Math.sqrt(16_000_000 / (width * height)), 16_000 / Math.max(width, height));
}

/** Pictures in one row or column, each scaled to the same height or width. */
export function rowLayout(sizes: Size[], direction: "side" | "stack", gap: number): { size: Size; places: Rect[] } {
  const side = direction === "side";
  const edge = Math.min(...sizes.map((s) => (side ? s.height : s.width)));
  let at = 0;
  const places = sizes.map((s) => {
    const scale = edge / (side ? s.height : s.width);
    const w = Math.round(s.width * scale);
    const h = Math.round(s.height * scale);
    const place = side ? { x: at, y: 0, w, h } : { x: 0, y: at, w, h };
    at += (side ? w : h) + gap;
    return place;
  });
  return { size: side ? { width: at - gap, height: edge } : { width: edge, height: at - gap }, places };
}

/** A grid of equal cells. A short last row is stretched across the full width, so no cell is left empty. */
export function gridLayout(count: number, columns: number, width: number, cellRatio: number, gap: number): { size: Size; places: Rect[] } {
  const rows = Math.ceil(count / columns);
  const cellW = (width - gap * (columns + 1)) / columns;
  const cellH = cellW / cellRatio;
  const places = Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / columns);
    const inRow = row === rows - 1 ? count - row * columns : columns;
    const w = (width - gap * (inRow + 1)) / inRow;
    return { x: gap + (i % columns) * (w + gap), y: gap + row * (cellH + gap), w, h: cellH };
  });
  return { size: { width, height: Math.round(rows * cellH + gap * (rows + 1)) }, places };
}

/** The part of a picture that fills a frame of another shape without stretching. */
export function coverCrop(picture: Size, frame: { w: number; h: number }): Rect {
  const ratio = frame.w / frame.h;
  let w = picture.width;
  let h = w / ratio;
  if (h > picture.height) {
    h = picture.height;
    w = h * ratio;
  }
  return { x: (picture.width - w) / 2, y: (picture.height - h) / 2, w, h };
}

/** Breaks text into lines no wider than `max`, keeping the writer's own line breaks. */
export function wrapLines(text: string, max: number, measure: (line: string) => number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > max) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines.filter(Boolean);
}

export interface Adjust {
  brightness: number;
  contrast: number;
  saturation: number;
  look: "none" | "mono" | "sepia";
}

/** Changes RGBA pixels in place. Done by hand because not every browser supports canvas filters. */
export function adjustPixels(data: Uint8ClampedArray, { brightness, contrast, saturation, look }: Adjust): void {
  const add = (brightness / 100) * 255;
  const c = contrast / 100;
  const s = look === "mono" ? 0 : saturation / 100;
  for (let i = 0; i < data.length; i += 4) {
    let r = (data[i] - 128) * c + 128 + add;
    let g = (data[i + 1] - 128) * c + 128 + add;
    let b = (data[i + 2] - 128) * c + 128 + add;
    const grey = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    r = grey + (r - grey) * s;
    g = grey + (g - grey) * s;
    b = grey + (b - grey) * s;
    if (look === "sepia") {
      [r, g, b] = [0.393 * r + 0.769 * g + 0.189 * b, 0.349 * r + 0.686 * g + 0.168 * b, 0.272 * r + 0.534 * g + 0.131 * b];
    }
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }
}

/** The tiles of a profile grid, listed in the order to post them: the last tile first, so the newest lands top left. */
export function postingOrder(box: Rect, columns: number, rows: number): Rect[] {
  const w = box.w / columns;
  const h = box.h / rows;
  const tiles: Rect[] = [];
  for (let row = rows - 1; row >= 0; row -= 1) for (let col = columns - 1; col >= 0; col -= 1) tiles.push({ x: box.x + col * w, y: box.y + row * h, w, h });
  return tiles;
}

/** Marks a JPEG as 300 dots per inch, so it prints at its true size. Leaves anything else as it is. */
export function setJpegDpi(jpeg: Uint8Array, dpi: number): Uint8Array {
  const out = jpeg.slice();
  const jfif = out[2] === 0xff && out[3] === 0xe0 && String.fromCharCode(...out.subarray(6, 10)) === "JFIF";
  if (jfif) {
    out[13] = 1;
    out[14] = out[16] = dpi >> 8;
    out[15] = out[17] = dpi & 0xff;
  }
  return out;
}

const hex = (value: number) => value.toString(16).padStart(2, "0");

export function colourCodes(r: number, g: number, b: number): { hex: string; rgb: string; hsl: string } {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z);
  const min = Math.min(x, y, z);
  const light = (max + min) / 2;
  const range = max - min;
  const sat = range === 0 ? 0 : range / (1 - Math.abs(2 * light - 1));
  let hue = 0;
  if (range !== 0) hue = max === x ? ((y - z) / range + 6) % 6 : max === y ? (z - x) / range + 2 : (x - y) / range + 4;
  return { hex: `#${hex(r)}${hex(g)}${hex(b)}`, rgb: `rgb(${r}, ${g}, ${b})`, hsl: `hsl(${Math.round(hue * 60)}, ${Math.round(sat * 100)}%, ${Math.round(light * 100)}%)` };
}

/** The most common colours of a picture, merging near shades. */
export function mainColours(data: Uint8ClampedArray, count: number): [number, number, number][] {
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5);
    const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    bucket.n += 1;
    bucket.r += data[i];
    bucket.g += data[i + 1];
    bucket.b += data[i + 2];
    buckets.set(key, bucket);
  }
  return [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, count)
    .map((v) => [Math.round(v.r / v.n), Math.round(v.g / v.n), Math.round(v.b / v.n)]);
}
