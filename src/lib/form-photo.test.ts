import { describe, expect, it } from "vitest";
import { byteRange, cmToPixels, fitJpeg, FORM_PRESETS, limitsProblem, padJpeg, SUBJECT_LABEL, whitenPaper } from "./form-photo";

/** The blocks of a JPG up to the picture data, as [marker, length]. */
function blocks(jpeg: Uint8Array): [number, number][] {
  const found: [number, number][] = [];
  let at = 2;
  while (at < jpeg.length && jpeg[at] === 0xff && jpeg[at + 1] !== 0xda && jpeg[at + 1] !== 0xd9) {
    const length = (jpeg[at + 2] << 8) | jpeg[at + 3];
    found.push([jpeg[at + 1], length]);
    at += 2 + length;
  }
  expect(jpeg[at], "a block ended in the wrong place").toBe(0xff);
  return found;
}

const JFIF = [0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0];
const jpegOf = (size: number) => {
  const jpeg = new Uint8Array(size);
  jpeg.set([0xff, 0xd8, ...JFIF, 0xff, 0xda]);
  jpeg.set([0xff, 0xd9], size - 2);
  return jpeg;
};

describe("form rules", () => {
  it("keeps every rule usable, with a tip or a stated size", () => {
    for (const form of FORM_PRESETS) {
      expect(Object.keys(form.rules).length, form.id).toBeGreaterThan(0);
      for (const [subject, rule] of Object.entries(form.rules)) {
        expect(SUBJECT_LABEL[subject as keyof typeof SUBJECT_LABEL]).toBeTruthy();
        expect(limitsProblem(rule), `${form.id} ${subject}`).toBeNull();
        expect(Number.isInteger(rule.dpi)).toBe(true);
      }
    }
  });

  it("states the numbers in the official notices", () => {
    const rule = (id: string, subject: keyof typeof SUBJECT_LABEL) => {
      const found = FORM_PRESETS.find((form) => form.id === id)!.rules[subject]!;
      return [found.width, found.height, found.minKb, found.maxKb];
    };
    expect(rule("ibps", "photo")).toEqual([200, 230, 20, 50]);
    expect(rule("ibps", "signature")).toEqual([140, 60, 10, 20]);
    expect(rule("ibps", "thumb")).toEqual([240, 240, 20, 50]);
    expect(rule("ibps", "declaration")).toEqual([800, 400, 50, 100]);
    expect(rule("ssc", "signature")).toEqual([cmToPixels(6, 300), cmToPixels(2, 300), 10, 20]);
    expect(rule("upsc", "photo").slice(2)).toEqual([20, 200]);
    expect(rule("upsc", "signature")).toEqual([500, 500, 20, 100]);
    expect(rule("jee", "signature").slice(2)).toEqual([10, 100]);
    expect(rule("cuet", "signature").slice(2)).toEqual([10, 50]);
    expect(rule("pan", "photo")).toEqual([cmToPixels(2.5, 200), cmToPixels(3.5, 200), 0, 20]);
    expect(rule("pan", "signature")).toEqual([cmToPixels(4.5, 200), cmToPixels(2, 200), 0, 10]);
  });

  it("stays inside the limits whether a form counts 1,000 or 1,024 bytes to a KB", () => {
    const { min, max } = byteRange(20, 50);
    for (const bytes of [min, max]) for (const kb of [1000, 1024]) expect(bytes / kb >= 20 && bytes / kb <= 50, `${bytes} / ${kb}`).toBe(true);
  });

  it("explains numbers that cannot work", () => {
    const good = { width: 200, height: 230, minKb: 20, maxKb: 50 };
    expect(limitsProblem(good)).toBeNull();
    expect(limitsProblem({ ...good, minKb: 0 })).toBeNull();
    for (const bad of [{ width: 5 }, { width: NaN }, { height: 9000 }, { maxKb: 0 }, { minKb: 50 }, { minKb: NaN }, { maxKb: 90_000 }]) expect(limitsProblem({ ...good, ...bad }), JSON.stringify(bad)).toMatch(/\.$/);
  });
});

describe("file size", () => {
  it("adds filler to the exact byte, as blocks every reader skips", () => {
    for (const extra of [1, 3, 4, 5, 100, 65_537, 65_538, 65_540, 65_541, 200_000]) {
      const jpeg = jpegOf(3000);
      const padded = padJpeg(jpeg, 3000 + extra);
      // A block cannot be shorter than four bytes, so the smallest gaps go a little over.
      expect(padded.length - 3000, String(extra)).toBe(Math.max(4, extra));
      const found = blocks(padded);
      expect(found[0]).toEqual([0xe0, 16]);
      expect(found.slice(1).every(([marker, length]) => marker === 0xfe && length >= 2)).toBe(true);
      // Everything after the start marker and the JFIF header (20 bytes) is as it was.
      expect(padded.slice(-2980)).toEqual(jpeg.slice(20));
    }
  });

  it("does not add anything to a file that is big enough, and refuses other formats", () => {
    expect(padJpeg(jpegOf(3000), 2000)).toEqual(jpegOf(3000));
    expect(() => padJpeg(new Uint8Array([0x89, 0x50, 0x4e, 0x47]), 100)).toThrow(/JPG/);
  });

  // Stands in for the browser's encoder: a file grows with quality.
  const encoder = (biggest: number) => {
    const asked: number[] = [];
    return { asked, encode: async (quality: number) => (asked.push(quality), jpegOf(Math.round(300 + biggest * quality ** 2))) };
  };

  it("keeps the best quality that fits", async () => {
    const big = encoder(400_000);
    const result = await fitJpeg(big.encode, byteRange(20, 50));
    expect(result.fits).toBe(true);
    expect(result.added).toBe(0);
    expect(result.bytes.length).toBeLessThanOrEqual(50_000);
    expect(result.bytes.length).toBeGreaterThan(48_000);
    expect(big.asked.length).toBeLessThan(12);
  });

  it("fills up a picture that is too small even at full quality", async () => {
    const result = await fitJpeg(encoder(4000).encode, byteRange(10, 20));
    expect(result).toMatchObject({ quality: 1, fits: true });
    expect(result.bytes.length).toBe(10_240);
    expect(result.added).toBe(10_240 - 4300);
  });

  it("says when nothing fits", async () => {
    const result = await fitJpeg(async () => jpegOf(90_000), byteRange(0, 10));
    expect(result).toMatchObject({ fits: false, added: 0 });
    expect(result.bytes.length).toBe(90_000);
  });
});

describe("cleaning the paper", () => {
  const [width, height] = [600, 200];
  const isInk = (x: number, y: number) => Math.abs(y - (100 + 40 * Math.sin(x / 40))) < 3 && x > 60 && x < 540;
  const isBlot = (x: number, y: number) => x > 280 && x < 330 && y > 20 && y < 70;
  /** Yellowish paper, bright on the left and in shadow on the right, with a pen line and a solid blot. */
  const photo = () => {
    const pixels = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y += 1)
      for (let x = 0; x < width; x += 1) {
        const light = 0.9 - 0.45 * (x / width);
        const ink = isInk(x, y) || isBlot(x, y) ? 0.25 : 1;
        pixels.set([250 * light * ink, 240 * light * ink, 205 * light * ink, 255], (y * width + x) * 4);
      }
    return pixels;
  };

  it("turns shaded yellow paper white and keeps the ink dark", () => {
    const pixels = photo();
    whitenPaper(pixels, width, height);
    let [paper, white, ink, dark] = [0, 0, 0, 0];
    for (let y = 0; y < height; y += 1)
      for (let x = 0; x < width; x += 1) {
        const [r, g, b, a] = pixels.subarray((y * width + x) * 4, (y * width + x) * 4 + 4);
        expect(a).toBe(255);
        if (isInk(x, y) || isBlot(x, y)) {
          ink += 1;
          if (Math.max(r, g, b) < 110) dark += 1;
        } else {
          paper += 1;
          if (Math.min(r, g, b) > 245) white += 1;
        }
      }
    expect(white / paper).toBeGreaterThan(0.99);
    expect(dark / ink).toBeGreaterThan(0.98);
  });
});
