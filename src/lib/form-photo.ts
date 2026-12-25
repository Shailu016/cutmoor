/**
 * Photos, signatures and thumb impressions for online forms, which ask for a JPG with exact pixels and a file size
 * between two limits. The rules below were read in the official notices named in `source`, on the day in CHECKED.
 */

export type Subject = "photo" | "signature" | "thumb" | "declaration";

export const SUBJECT_LABEL: Record<Subject, string> = {
  photo: "Photo",
  signature: "Signature",
  thumb: "Thumb impression",
  declaration: "Written declaration",
};

/** Plain names, because forms refuse odd ones. UPSC asks for exactly "photo" and "signature". */
export const FILE_NAME: Record<Subject, string> = {
  photo: "photo.jpg",
  signature: "signature.jpg",
  thumb: "thumb.jpg",
  declaration: "declaration.jpg",
};

/** Ink on paper, where a grey or yellow background can be cleaned. A thumb print is left as it is: its solid ink would be thinned. */
export const isInkOnPaper = (subject: Subject): boolean => subject === "signature" || subject === "declaration";

export interface FormRule {
  width: number;
  height: number;
  /** False when the notice gives no pixel size, so the one here is our suggestion. */
  pixelsStated: boolean;
  minKb: number;
  maxKb: number;
  dpi: number;
  /** What the visitor should know before uploading. */
  tip?: string;
}

export interface FormPreset {
  id: string;
  label: string;
  /** The notice the numbers come from. */
  source: string;
  rules: Partial<Record<Subject, FormRule>>;
  /** Why a part is missing, when people look for it. */
  missing?: Partial<Record<Subject, string>>;
}

export const CHECKED = "25 December 2026";

/** A 3.5 × 4.5 cm picture at 300 dots per inch, for notices that name no pixel size. */
const PASSPORT_PIXELS = { width: 413, height: 531, pixelsStated: false, dpi: 300 };
const NTA_PHOTO: FormRule = { ...PASSPORT_PIXELS, minKb: 10, maxKb: 200, tip: "About 80% of the picture should be your face, with both ears visible, on a white background." };
const NTA_SIGNATURE = { width: 600, height: 200, pixelsStated: false, dpi: 200, minKb: 10 };

export const FORM_PRESETS: FormPreset[] = [
  {
    id: "ibps",
    label: "IBPS and bank jobs",
    source: "IBPS upload guidelines for five 2026 recruitments",
    rules: {
      photo: { width: 200, height: 230, pixelsStated: true, minKb: 20, maxKb: 50, dpi: 200, tip: "A recent colour photo on a light, preferably white, background." },
      signature: { width: 140, height: 60, pixelsStated: true, minKb: 10, maxKb: 20, dpi: 200, tip: "Sign in black ink on white paper. Capital letters are not accepted." },
      thumb: { width: 240, height: 240, pixelsStated: true, minKb: 20, maxKb: 50, dpi: 200, tip: "Left thumb, black or blue ink, on white paper." },
      declaration: { width: 800, height: 400, pixelsStated: true, minKb: 50, maxKb: 100, dpi: 200, tip: "Write it yourself in English with black ink. Capital letters are not accepted." },
    },
  },
  {
    id: "ssc",
    label: "SSC",
    source: "SSC CGL 2026 and CHSL 2026 notices",
    rules: {
      signature: { width: 709, height: 236, pixelsStated: false, minKb: 10, maxKb: 20, dpi: 300, tip: "This is 6.0 × 2.0 cm. An annexure of the same notices says 4.0 × 2.0 cm, so check what your form shows." },
    },
    missing: { photo: "SSC takes your photo live, with your webcam or phone, while you fill in the form. There is no photo to upload." },
  },
  {
    id: "upsc",
    label: "UPSC",
    source: "UPSC photo and signature instructions, and the CMS 2026 notice",
    rules: {
      photo: { width: 700, height: 900, pixelsStated: false, minKb: 20, maxKb: 200, dpi: 300, tip: "Your face must cover at least three quarters of the picture. Plain white background, both ears visible, looking straight ahead." },
      signature: { width: 500, height: 500, pixelsStated: true, minKb: 20, maxKb: 100, dpi: 200, tip: "UPSC wants exactly three signatures in one picture, one below the other with a gap between them, in black ink on plain paper. Its limit is 350 to 500 pixels." },
    },
  },
  {
    id: "jee",
    label: "JEE Main",
    source: "JEE (Main) 2027 information bulletin",
    rules: { photo: NTA_PHOTO, signature: { ...NTA_SIGNATURE, maxKb: 100 } },
  },
  {
    id: "neet",
    label: "NEET",
    source: "NEET (UG) 2026 information bulletin",
    rules: {
      photo: NTA_PHOTO,
      signature: { ...NTA_SIGNATURE, maxKb: 100 },
      thumb: { width: 800, height: 600, pixelsStated: false, minKb: 10, maxKb: 200, dpi: 200, tip: "NEET asks for the fingers and thumbs of each hand." },
    },
  },
  {
    id: "cuet",
    label: "CUET and UGC-NET",
    source: "CUET (UG) 2026 and UGC-NET December 2026 bulletins",
    rules: { photo: NTA_PHOTO, signature: { ...NTA_SIGNATURE, maxKb: 50 } },
  },
  {
    id: "pan",
    label: "PAN card",
    source: "Protean guidelines for scanned PAN applications",
    rules: {
      photo: { width: 197, height: 276, pixelsStated: false, minKb: 0, maxKb: 20, dpi: 200, tip: "This is 2.5 × 3.5 cm at 200 DPI, in colour." },
      signature: { width: 354, height: 157, pixelsStated: false, minKb: 0, maxKb: 10, dpi: 200, tip: "This is 4.5 × 2 cm at 200 DPI." },
    },
  },
];

/** Forms count a KB as 1,000 or 1,024 bytes. This range is inside the limits either way. */
export function byteRange(minKb: number, maxKb: number): { min: number; max: number } {
  return { min: Math.ceil(minKb * 1024), max: Math.floor(maxKb * 1000) };
}

export const cmToPixels = (cm: number, dpi: number): number => Math.round((cm / 2.54) * dpi);

export function limitsProblem(rule: Pick<FormRule, "width" | "height" | "minKb" | "maxKb">): string | null {
  const { width, height, minKb, maxKb } = rule;
  if (![width, height].every((edge) => Number.isInteger(edge) && edge >= 16 && edge <= 4000)) return "Width and height must be between 16 and 4000 pixels.";
  if (!(maxKb >= 1)) return "Type the largest size your form allows, in KB.";
  if (minKb < 0 || !Number.isFinite(minKb)) return "The smallest size cannot be below 0 KB.";
  if (maxKb > 20_000) return "The largest size cannot be over 20,000 KB.";
  const range = byteRange(minKb, maxKb);
  if (range.min >= range.max) return "The largest size must be clearly bigger than the smallest.";
  return null;
}

/** One comment block of a JPG can hold this much text. */
const COMMENT_MAX = 65_533;

/**
 * Makes a JPG bigger without touching the picture, by adding comment blocks, a normal part of the format that every
 * reader skips. Tiny pictures need this: 140 × 60 pixels can stay under 10 KB even at the best quality.
 */
export function padJpeg(jpeg: Uint8Array, bytes: number): Uint8Array<ArrayBuffer> {
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) throw new Error("Only a JPG can be padded.");
  let missing = bytes - jpeg.length;
  if (missing <= 0) return new Uint8Array(jpeg);
  const blocks: Uint8Array[] = [];
  while (missing > 0) {
    // Four bytes name the block and its length; the rest is filler. A last block must not be shorter than that.
    let filler = Math.min(COMMENT_MAX, Math.max(0, missing - 4));
    if (missing - 4 - filler > 0 && missing - 4 - filler < 4) filler -= 4;
    const block = new Uint8Array(4 + filler).fill(0x20);
    block.set([0xff, 0xfe, (filler + 2) >> 8, (filler + 2) & 0xff]);
    blocks.push(block);
    missing -= block.length;
  }
  // After the JFIF header when there is one: readers expect it first.
  const at = jpeg[2] === 0xff && jpeg[3] === 0xe0 ? 4 + ((jpeg[4] << 8) | jpeg[5]) : 2;
  const out = new Uint8Array(jpeg.length + blocks.reduce((sum, block) => sum + block.length, 0));
  out.set(jpeg.subarray(0, at));
  let position = at;
  for (const block of blocks) {
    out.set(block, position);
    position += block.length;
  }
  out.set(jpeg.subarray(at), position);
  return out;
}

export interface FitResult {
  bytes: Uint8Array<ArrayBuffer>;
  quality: number;
  /** Bytes of filler added to reach the smallest allowed size. */
  added: number;
  /** False when even the lowest quality is over the limit. */
  fits: boolean;
}

/** Finds the best quality whose file is inside the range. `encode` turns a quality (0 to 1) into a JPG. */
export async function fitJpeg(encode: (quality: number) => Promise<Uint8Array>, range: { min: number; max: number }): Promise<FitResult> {
  const finish = (jpeg: Uint8Array, quality: number, fits: boolean): FitResult => {
    const bytes = padJpeg(jpeg, fits ? range.min : 0);
    return { bytes, quality, added: bytes.length - jpeg.length, fits };
  };
  const best = await encode(1);
  if (best.length <= range.max) return finish(best, 1, true);
  let low = 0.05;
  let high = 1;
  let kept: { jpeg: Uint8Array; quality: number } | null = null;
  for (let step = 0; step < 8; step += 1) {
    const quality = (low + high) / 2;
    const jpeg = await encode(quality);
    if (jpeg.length <= range.max) {
      kept = { jpeg, quality };
      low = quality;
    } else high = quality;
  }
  if (kept) return finish(kept.jpeg, kept.quality, true);
  const smallest = await encode(0.05);
  return finish(smallest, 0.05, smallest.length <= range.max);
}

/**
 * Turns a phone photo of ink on paper into dark ink on white. The paper's own brightness is measured in every part of
 * the picture, so shadows and yellow light go while the strokes keep their shape and colour.
 */
export function whitenPaper(pixels: Uint8ClampedArray, width: number, height: number): void {
  // The paper is the brightest thing in each small square; ink covers only part of most squares.
  const cell = Math.max(6, Math.round(Math.max(width, height) / 48));
  const columns = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const column = (value: number) => Math.min(columns - 1, Math.max(0, value));
  const row = (value: number) => Math.min(rows - 1, Math.max(0, value));

  const measure = (channel: number): { levels: Float32Array; grain: number } => {
    const levels = new Float32Array(columns * rows);
    const grains = new Float32Array(columns * rows);
    const histogram = new Uint32Array(256);
    for (let r = 0; r < rows; r += 1)
      for (let c = 0; c < columns; c += 1) {
        histogram.fill(0);
        let count = 0;
        for (let y = r * cell; y < Math.min(height, (r + 1) * cell); y += 1)
          for (let x = c * cell; x < Math.min(width, (c + 1) * cell); x += 1) {
            histogram[pixels[(y * width + x) * 4 + channel]] += 1;
            count += 1;
          }
        // The level that nine in ten of the pixels stay under, so a few bright specks do not decide, and the middle one.
        let level = 0;
        let middle = 255;
        for (let above = 0; middle > 0; middle -= 1) {
          above += histogram[middle];
          if (!level && above >= count * 0.1) level = middle;
          if (above >= count * 0.5) break;
        }
        levels[r * columns + c] = Math.max(20, level);
        grains[r * columns + c] = (level - middle) / Math.max(20, level);
      }
    // How uneven plain paper is: the camera's noise. Most squares have no ink, so the middle one shows it.
    return { levels, grain: grains.sort()[grains.length >> 1] };
  };

  /** The brightest (or darkest) of the squares around each square. */
  const spread = (levels: Float32Array, pick: (a: number, b: number) => number): Float32Array =>
    levels.map((level, index) => {
      let best = level;
      for (let y = -2; y <= 2; y += 1) for (let x = -2; x <= 2; x += 1) best = pick(best, levels[row(Math.floor(index / columns) + y) * columns + column((index % columns) + x)]);
      return best;
    });

  for (let channel = 0; channel < 3; channel += 1) {
    // Brightest, then darkest, of the neighbours: dark patches as narrow as a thick stroke are filled in with paper,
    // while a shadow, which is wider, keeps its place and its edge.
    const { levels, grain } = measure(channel);
    const paper = spread(spread(levels, Math.max), Math.min);
    // From 85% of the paper's brightness up is white, less in a grainy photo, and a quarter of it or below is black.
    const white = Math.min(0.85, Math.max(0.6, 1 - 2.6 * grain));
    for (let y = 0; y < height; y += 1) {
      const gridY = (y + 0.5) / cell - 0.5;
      const top = Math.floor(gridY);
      const down = gridY - top;
      const upper = row(top) * columns;
      const lower = row(top + 1) * columns;
      for (let x = 0; x < width; x += 1) {
        const gridX = (x + 0.5) / cell - 0.5;
        const left = Math.floor(gridX);
        const across = gridX - left;
        const [a, b] = [column(left), column(left + 1)];
        const level = (paper[upper + a] * (1 - across) + paper[upper + b] * across) * (1 - down) + (paper[lower + a] * (1 - across) + paper[lower + b] * across) * down;
        const index = (y * width + x) * 4 + channel;
        pixels[index] = ((pixels[index] / level - 0.25) / (white - 0.25)) * 255;
      }
    }
  }
}
