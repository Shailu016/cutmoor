import { useEffect, useRef, useState } from "react";
import { baseName } from "../../lib/format";
import { canvasToBlob, IMAGE_EXT, loadImage, type ImageFormat, type LoadedImage } from "../../lib/image";
import { makeIco } from "../../lib/ico";
import { adjustPixels, canvasScale, coverCrop, gridLayout, postingOrder, rowLayout, setJpegDpi, wrapLines, type Adjust } from "../../lib/image-more-args";
import { makePdf, type PdfPage } from "../../lib/pdf";
import { makeZip } from "../../lib/zip";
import type { Box } from "../../lib/crop";
import { SpecTool, type Spec, type Values } from "./SpecTool";

const PICTURE = { accept: "image/*,.heic,.heif", dropKind: "image" as const, noEncoder: true, hint: "JPG, PNG, WebP, or HEIC." };
const name = (file: File, suffix: string, ext: string) => `${baseName(file.name)}${suffix}.${ext}`;
const FONT = '"Geist Variable", "Segoe UI", system-ui, -apple-system, "Noto Sans", "Noto Sans Devanagari", sans-serif';
const MEME_FONT = `Impact, Anton, "Arial Black", ${FONT}`;

/** A canvas drawn in the picture's own coordinates, scaled down when it would be too big to paint or show. */
function makeCanvas(width: number, height: number, maxEdge: number, background?: string) {
  const k = canvasScale(width, height, maxEdge);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * k));
  canvas.height = Math.max(1, Math.round(height * k));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("The browser could not create a canvas. Try a smaller picture.");
  ctx.imageSmoothingQuality = "high";
  ctx.scale(canvas.width / width, canvas.height / height);
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
  }
  return { canvas, ctx };
}

async function loadAll(files: File[]): Promise<LoadedImage[]> {
  const images: LoadedImage[] = [];
  try {
    for (const file of files) images.push(await loadImage(file));
  } catch (error) {
    images.forEach((image) => image.release());
    throw error;
  }
  return images;
}

type Draw = (images: LoadedImage[], values: Values, box: Box | null, maxEdge: number) => HTMLCanvasElement;

/** The result as it will look, redrawn as the settings change. */
function Preview({ files, values, box, draw }: { files: File[]; values: Values; box: Box | null; draw: Draw }) {
  const [images, setImages] = useState<LoadedImage[] | null>(null);
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false;
    let loaded: LoadedImage[] = [];
    setImages(null);
    loadAll(files).then(
      (result) => {
        loaded = result;
        if (cancelled) result.forEach((image) => image.release());
        else setImages(result);
      },
      () => undefined,
    );
    return () => {
      cancelled = true;
      loaded.forEach((image) => image.release());
    };
  }, [files]);
  useEffect(() => {
    if (!images?.length) return;
    const timer = window.setTimeout(() => {
      try {
        const canvas = draw(images, values, box, 900);
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", "Preview of the result");
        canvas.style.cssText = "display:block;max-width:100%;max-height:360px;margin:0 auto 16px";
        holder.current?.replaceChildren(canvas);
      } catch {
        holder.current?.replaceChildren();
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [images, values, box, draw]);
  return <div ref={holder} />;
}

const preview = (draw: Draw): Spec["preview"] => ({ files, values, box }) => <Preview files={files} values={values} box={box} draw={draw} />;

/** Draws at full size and saves. `format` follows the settings, or is fixed. */
const save =
  (draw: Draw, suffix: string, format: (values: Values) => ImageFormat): Spec["run"] =>
  ({ job, files, values, box }) => {
    const kind = format(values);
    const output = name(files[0], suffix, IMAGE_EXT[kind]);
    void job.runCustom(output, async ({ setStatus }) => {
      setStatus("Drawing the picture…");
      const images = await loadAll(files);
      try {
        return { blob: await canvasToBlob(draw(images, values, box, Infinity), kind, 0.92) };
      } finally {
        images.forEach((image) => image.release());
      }
    });
  };

const FORMATS = { key: "format", label: "Save as", type: "segmented" as const, value: "jpeg", options: [{ value: "jpeg", label: "JPG" }, { value: "png", label: "PNG" }, { value: "webp", label: "WebP" }] };
const chosen = (values: Values) => values.format as ImageFormat;
const COLOURS = [{ value: "#ffffff", label: "White" }, { value: "#111111", label: "Black" }, { value: "#f2efe9", label: "Cream" }];
const GAPS = [{ value: 0, label: "None" }, { value: 12, label: "Thin" }, { value: 32, label: "Wide" }];

// ---- pictures to PDF -----------------------------------------------------------------------------------------

const PAPER: Record<string, [number, number]> = { a4: [595.28, 841.89], letter: [612, 792] };

const pdf: Spec = {
  ...PICTURE,
  hint: "Choose one or more pictures. Each one becomes a page.",
  idle: "Choose pictures, put them in order, and make a PDF on your device.",
  button: "Make PDF",
  many: { min: 1, max: 100, add: "Add more pictures" },
  fields: [
    { key: "paper", label: "Page size", type: "segmented", value: "a4", options: [{ value: "a4", label: "A4" }, { value: "letter", label: "US Letter" }, { value: "fit", label: "Same as picture" }] },
    { key: "margin", label: "Margin", type: "segmented", value: 24, options: [{ value: 0, label: "None" }, { value: 24, label: "Small" }, { value: 56, label: "Wide" }], when: (v) => v.paper !== "fit" },
    { key: "quality", label: "Picture quality", type: "segmented", value: 0.9, options: [{ value: 0.75, label: "Smaller file" }, { value: 0.9, label: "Good" }, { value: 0.96, label: "Best" }] },
  ],
  run: ({ job, files, values }) => {
    const output = files.length === 1 ? name(files[0], "", "pdf") : "pictures.pdf";
    void job.runCustom(output, async ({ signal, setStatus, setProgress }) => {
      const pages: PdfPage[] = [];
      for (const [index, file] of files.entries()) {
        if (signal.aborted) break;
        setStatus(`Adding picture ${index + 1} of ${files.length}…`);
        const image = await loadImage(file);
        try {
          const { canvas, ctx } = makeCanvas(image.width, image.height, 4000, "#ffffff");
          ctx.drawImage(image.source, 0, 0, image.width, image.height);
          const jpeg = new Uint8Array(await (await canvasToBlob(canvas, "jpeg", Number(values.quality))).arrayBuffer());
          const pixels = { width: canvas.width, height: canvas.height };
          if (values.paper === "fit") {
            const page = { width: pixels.width * 0.75, height: pixels.height * 0.75 };
            pages.push({ jpeg, pixels, page, place: { x: 0, y: 0, ...page } });
          } else {
            const [short, long] = PAPER[String(values.paper)];
            const wide = pixels.width > pixels.height;
            const page = { width: wide ? long : short, height: wide ? short : long };
            const margin = Number(values.margin);
            const scale = Math.min((page.width - margin * 2) / pixels.width, (page.height - margin * 2) / pixels.height);
            const width = pixels.width * scale;
            const height = pixels.height * scale;
            pages.push({ jpeg, pixels, page, place: { x: (page.width - width) / 2, y: (page.height - height) / 2, width, height } });
          }
        } finally {
          image.release();
        }
        setProgress((index + 1) / files.length);
      }
      return { blob: makePdf(pages) };
    });
  },
};

// ---- collage and combine -------------------------------------------------------------------------------------

const drawCollage: Draw = (images, values, _box, maxEdge) => {
  const columns = Number(values.columns) || Math.ceil(Math.sqrt(images.length));
  const gap = Number(values.gap);
  const { size, places } = gridLayout(images.length, Math.min(columns, images.length), 2000, Number(values.shape), gap);
  const { canvas, ctx } = makeCanvas(size.width, size.height, maxEdge, String(values.background));
  images.forEach((image, index) => {
    const place = places[index];
    const part = coverCrop(image, place);
    ctx.drawImage(image.source, part.x, part.y, part.w, part.h, place.x, place.y, place.w, place.h);
  });
  return canvas;
};

const collage: Spec = {
  ...PICTURE,
  hint: "Choose two to nine pictures. They fill the grid in the order of the list.",
  idle: "Choose your pictures and arrange them into one collage.",
  button: "Make collage",
  many: { min: 2, max: 9, add: "Add more pictures" },
  fields: [
    { key: "columns", label: "Columns", type: "segmented", value: 0, options: [{ value: 0, label: "Automatic" }, { value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }] },
    { key: "shape", label: "Cell shape", type: "segmented", value: 1, options: [{ value: 1, label: "Square" }, { value: 0.8, label: "Portrait" }, { value: 1.5, label: "Landscape" }] },
    { key: "gap", label: "Space between", type: "segmented", value: 12, options: GAPS },
    { key: "background", label: "Border colour", type: "segmented", value: "#ffffff", options: COLOURS },
    FORMATS,
  ],
  preview: preview(drawCollage),
  run: save(drawCollage, "-collage", chosen),
};

const drawCombined: Draw = (images, values, _box, maxEdge) => {
  const { size, places } = rowLayout(images, values.direction as "side" | "stack", Number(values.gap));
  const { canvas, ctx } = makeCanvas(size.width, size.height, maxEdge, String(values.background));
  images.forEach((image, index) => ctx.drawImage(image.source, places[index].x, places[index].y, places[index].w, places[index].h));
  return canvas;
};

const combine: Spec = {
  ...PICTURE,
  hint: "Choose two or more pictures. They are joined in the order of the list.",
  idle: "Choose pictures to join them side by side or one above the other.",
  button: "Combine pictures",
  many: { min: 2, max: 20, add: "Add more pictures" },
  fields: [
    { key: "direction", label: "Direction", type: "segmented", value: "side", options: [{ value: "side", label: "Side by side" }, { value: "stack", label: "Top to bottom" }] },
    { key: "gap", label: "Space between", type: "segmented", value: 0, options: GAPS },
    { key: "background", label: "Space colour", type: "segmented", value: "#ffffff", options: COLOURS, when: (v) => Number(v.gap) > 0 },
    FORMATS,
  ],
  preview: preview(drawCombined),
  run: save(drawCombined, "-combined", chosen),
};

// ---- words on pictures ---------------------------------------------------------------------------------------

interface Words {
  text: string;
  centerX: number;
  /** The top of the block, or its bottom or middle, by `anchor`. */
  y: number;
  anchor: "top" | "middle" | "bottom";
  size: number;
  maxWidth: number;
  font: string;
  color: string;
  outline: boolean;
  panel?: boolean;
}

function drawWords(ctx: CanvasRenderingContext2D, o: Words) {
  if (!o.text.trim()) return;
  ctx.font = `700 ${o.size}px ${o.font}`;
  const lines = wrapLines(o.text, o.maxWidth, (line) => ctx.measureText(line).width);
  const step = o.size * 1.2;
  const height = step * lines.length;
  const top = o.anchor === "top" ? o.y : o.anchor === "middle" ? o.y - height / 2 : o.y - height;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  if (o.panel) {
    const wide = Math.max(...lines.map((line) => ctx.measureText(line).width));
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(o.centerX - wide / 2 - o.size * 0.4, top - o.size * 0.15, wide + o.size * 0.8, height + o.size * 0.3);
  }
  lines.forEach((line, index) => {
    const y = top + step * index + step / 2;
    if (o.outline) {
      ctx.lineWidth = o.size * 0.14;
      ctx.strokeStyle = "#000000";
      ctx.strokeText(line, o.centerX, y);
    }
    ctx.fillStyle = o.color;
    ctx.fillText(line, o.centerX, y);
  });
}

const drawMeme: Draw = ([image], values, _box, maxEdge) => {
  const { canvas, ctx } = makeCanvas(image.width, image.height, maxEdge);
  ctx.drawImage(image.source, 0, 0, image.width, image.height);
  const upper = (key: string) => (values.capitals ? String(values[key]).toLocaleUpperCase() : String(values[key]));
  const shared = { centerX: image.width / 2, size: (image.width * Number(values.size)) / 100, maxWidth: image.width * 0.94, font: MEME_FONT, color: "#ffffff", outline: true };
  drawWords(ctx, { ...shared, text: upper("top"), y: image.height * 0.02, anchor: "top" });
  drawWords(ctx, { ...shared, text: upper("bottom"), y: image.height * 0.98, anchor: "bottom" });
  return canvas;
};

const meme: Spec = {
  ...PICTURE,
  idle: "Choose a picture, type the top and bottom lines, and save your meme.",
  button: "Make meme",
  fields: [
    { key: "top", label: "Top text", type: "text", value: "", rows: 1 },
    { key: "bottom", label: "Bottom text", type: "text", value: "", rows: 1 },
    { key: "size", label: "Letter size", type: "range", value: 9, min: 4, max: 18, unit: "%" },
    { key: "capitals", label: "All capitals", type: "check", value: true },
    FORMATS,
  ],
  preview: preview(drawMeme),
  blocked: ({ values }) => (String(values.top).trim() || String(values.bottom).trim() ? null : "Type a top or bottom line first."),
  run: save(drawMeme, "-meme", chosen),
};

const drawCaption: Draw = ([image], values, _box, maxEdge) => {
  const { canvas, ctx } = makeCanvas(image.width, image.height, maxEdge);
  ctx.drawImage(image.source, 0, 0, image.width, image.height);
  drawWords(ctx, {
    text: String(values.text),
    centerX: (image.width * Number(values.x)) / 100,
    y: (image.height * Number(values.y)) / 100,
    anchor: "middle",
    size: (image.width * Number(values.size)) / 100,
    maxWidth: image.width * 0.94,
    font: FONT,
    color: String(values.color),
    outline: Boolean(values.outline),
    panel: Boolean(values.panel),
  });
  return canvas;
};

const photoText: Spec = {
  ...PICTURE,
  idle: "Choose a picture, type your words, and put them where you want.",
  button: "Add text",
  fields: [
    { key: "text", label: "Your text", type: "text", value: "", placeholder: "Type your words" },
    { key: "x", label: "Across", type: "range", value: 50, min: 0, max: 100, unit: "%" },
    { key: "y", label: "Down", type: "range", value: 50, min: 0, max: 100, unit: "%" },
    { key: "size", label: "Letter size", type: "range", value: 7, min: 2, max: 20, unit: "%" },
    { key: "color", label: "Colour", type: "color", value: "#ffffff" },
    { key: "outline", label: "Dark outline", type: "check", value: true },
    { key: "panel", label: "Shaded box behind", type: "check", value: false },
    FORMATS,
  ],
  preview: preview(drawCaption),
  blocked: ({ values }) => (String(values.text).trim() ? null : "Type the text first."),
  run: save(drawCaption, "-text", chosen),
};

// ---- shapes and colour ---------------------------------------------------------------------------------------

const drawRounded: Draw = ([image], values, _box, maxEdge) => {
  const square = Boolean(values.square);
  const width = square ? Math.min(image.width, image.height) : image.width;
  const height = square ? width : image.height;
  const { canvas, ctx } = makeCanvas(width, height, maxEdge);
  const radius = (Math.min(width, height) * Number(values.radius)) / 100;
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, radius);
  ctx.clip();
  ctx.drawImage(image.source, (width - image.width) / 2, (height - image.height) / 2, image.width, image.height);
  return canvas;
};

const rounded: Spec = {
  ...PICTURE,
  idle: "Choose a picture and round its corners, or make it a circle.",
  button: "Round corners",
  fields: [
    { key: "radius", label: "Roundness", type: "range", value: 12, min: 2, max: 50, unit: "%", note: "50% on a square makes a circle." },
    { key: "square", label: "Cut to a square first", type: "check", value: false },
    { key: "format", label: "Save as", type: "segmented", value: "png", options: [{ value: "png", label: "PNG" }, { value: "webp", label: "WebP" }], note: "Both keep the corners see-through." },
  ],
  preview: preview(drawRounded),
  run: save(drawRounded, "-rounded", chosen),
};

const adjustment = (values: Values): Adjust => ({ brightness: Number(values.brightness), contrast: Number(values.contrast), saturation: Number(values.saturation), look: values.look as Adjust["look"] });

const drawAdjusted: Draw = ([image], values, _box, maxEdge) => {
  const { canvas, ctx } = makeCanvas(image.width, image.height, maxEdge);
  ctx.drawImage(image.source, 0, 0, image.width, image.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  adjustPixels(pixels.data, adjustment(values));
  ctx.putImageData(pixels, 0, 0);
  return canvas;
};

const filters: Spec = {
  ...PICTURE,
  idle: "Choose a picture and adjust its light and colour.",
  button: "Save picture",
  fields: [
    { key: "brightness", label: "Brightness", type: "range", value: 0, min: -50, max: 50 },
    { key: "contrast", label: "Contrast", type: "range", value: 100, min: 50, max: 180, unit: "%" },
    { key: "saturation", label: "Colour strength", type: "range", value: 100, min: 0, max: 200, unit: "%" },
    { key: "look", label: "Look", type: "segmented", value: "none", options: [{ value: "none", label: "As taken" }, { value: "mono", label: "Black and white" }, { value: "sepia", label: "Sepia" }] },
    FORMATS,
  ],
  preview: preview(drawAdjusted),
  run: save(drawAdjusted, "-adjusted", chosen),
};

// ---- icons, grids, passport photos ---------------------------------------------------------------------------

const drawIcon = (image: LoadedImage, values: Values, size: number, opaque: boolean) => {
  const background = values.background === "none" ? (opaque ? "#ffffff" : undefined) : String(values.background);
  const { canvas, ctx } = makeCanvas(size, size, Infinity, background);
  const scale = (values.fit === "fill" ? Math.max : Math.min)(size / image.width, size / image.height);
  ctx.drawImage(image.source, (size - image.width * scale) / 2, (size - image.height * scale) / 2, image.width * scale, image.height * scale);
  return canvas;
};

const SNIPPET = `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
`;
const MANIFEST = JSON.stringify({ icons: [192, 512].map((s) => ({ src: `/android-chrome-${s}x${s}.png`, sizes: `${s}x${s}`, type: "image/png" })) }, null, 2);

const drawIconPreview: Draw = ([image], values) => drawIcon(image, values, 192, false);

const favicon: Spec = {
  ...PICTURE,
  hint: "A square logo works best: PNG, JPG, or WebP.",
  idle: "Choose a logo and get every icon size a website needs.",
  button: "Make icons",
  footnote: "A ZIP with favicon.ico, PNG sizes, a manifest, and the HTML to paste.",
  fields: [
    { key: "fit", label: "Shape", type: "segmented", value: "fit", options: [{ value: "fit", label: "Show all of it" }, { value: "fill", label: "Fill the square" }] },
    { key: "background", label: "Background", type: "segmented", value: "none", options: [{ value: "none", label: "See-through" }, ...COLOURS.slice(0, 2)], note: "The Apple icon cannot be see-through, so it gets white." },
  ],
  preview: preview(drawIconPreview),
  run: ({ job, file, values }) => {
    const output = name(file, "-favicons", "zip");
    void job.runCustom(output, async ({ setStatus }) => {
      setStatus("Drawing the icons…");
      const image = await loadImage(file);
      try {
        const png = async (size: number, opaque = false) => new Uint8Array(await (await canvasToBlob(drawIcon(image, values, size, opaque), "png")).arrayBuffer());
        const ico = makeIco(await Promise.all([16, 32, 48].map(async (size) => ({ size, png: await png(size) }))));
        const text = (value: string) => new TextEncoder().encode(value);
        return {
          blob: makeZip([
            { name: "favicon.ico", data: ico },
            { name: "favicon-16x16.png", data: await png(16) },
            { name: "favicon-32x32.png", data: await png(32) },
            { name: "apple-touch-icon.png", data: await png(180, true) },
            { name: "android-chrome-192x192.png", data: await png(192) },
            { name: "android-chrome-512x512.png", data: await png(512) },
            { name: "site.webmanifest", data: text(MANIFEST) },
            { name: "head-snippet.html", data: text(SNIPPET) },
          ]),
        };
      } finally {
        image.release();
      }
    });
  },
};

const grid: Spec = {
  ...PICTURE,
  idle: "Choose a picture, frame it, and cut it into profile grid posts.",
  button: "Split picture",
  crop: true,
  cropLabel: "Area to split",
  cropRatio: (values) => (3 / Number(values.rows)) * Number(values.shape),
  footnote: "Post the files in number order, starting with post-01.",
  fields: [
    { key: "rows", label: "Rows of three", type: "segmented", value: 3, options: [{ value: 1, label: "1 row" }, { value: 2, label: "2 rows" }, { value: 3, label: "3 rows" }, { value: 4, label: "4 rows" }] },
    { key: "shape", label: "Post shape", type: "segmented", value: 0.8, options: [{ value: 0.8, label: "4:5 portrait" }, { value: 1, label: "Square" }] },
  ],
  blocked: ({ box }) => (box ? null : "Waiting for the picture to load…"),
  run: ({ job, file, values, box }) => {
    if (!box) return;
    const output = name(file, "-grid", "zip");
    void job.runCustom(output, async ({ setStatus, setProgress }) => {
      setStatus("Cutting the picture…");
      const image = await loadImage(file);
      try {
        const tiles = postingOrder(box, 3, Number(values.rows));
        const width = 1080;
        const height = Math.round(width / Number(values.shape));
        const entries = [];
        for (const [index, tile] of tiles.entries()) {
          const { canvas, ctx } = makeCanvas(width, height, Infinity, "#ffffff");
          ctx.drawImage(image.source, tile.x, tile.y, tile.w, tile.h, 0, 0, width, height);
          entries.push({ name: `post-${String(index + 1).padStart(2, "0")}.jpg`, data: new Uint8Array(await (await canvasToBlob(canvas, "jpeg", 0.92)).arrayBuffer()) });
          setProgress((index + 1) / tiles.length);
        }
        return { blob: makeZip(entries) };
      } finally {
        image.release();
      }
    });
  },
};

/** Photo sizes in millimetres. */
const PASSPORT: Record<string, [number, number]> = { "35x45": [35, 45], us: [50.8, 50.8], "50x70": [50, 70], "33x48": [33, 48] };
const toPixels = (mm: number) => Math.round((mm / 25.4) * 300);
const passportSize = (values: Values) => PASSPORT[String(values.size)];

const drawPassport: Draw = ([image], values, box, maxEdge) => {
  const [mmW, mmH] = passportSize(values);
  const w = toPixels(mmW);
  const h = toPixels(mmH);
  const part = box ?? coverCrop(image, { w, h });
  const sheet = values.layout === "sheet";
  // 6 x 4 inches at 300 dpi.
  const width = sheet ? 1800 : w;
  const height = sheet ? 1200 : h;
  const { canvas, ctx } = makeCanvas(width, height, maxEdge, "#ffffff");
  const gap = 24;
  const columns = sheet ? Math.floor((width - gap) / (w + gap)) : 1;
  const rows = sheet ? Math.floor((height - gap) / (h + gap)) : 1;
  const gapUsed = sheet ? gap : 0;
  const left = (width - columns * w - (columns - 1) * gapUsed) / 2;
  const top = (height - rows * h - (rows - 1) * gapUsed) / 2;
  for (let row = 0; row < rows; row += 1)
    for (let col = 0; col < columns; col += 1) {
      const x = left + col * (w + gapUsed);
      const y = top + row * (h + gapUsed);
      ctx.drawImage(image.source, part.x, part.y, part.w, part.h, x, y, w, h);
      if (sheet) {
        ctx.strokeStyle = "#bbbbbb";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
      }
    }
  return canvas;
};

const passport: Spec = {
  ...PICTURE,
  hint: "A clear, front-facing photo against a plain background.",
  idle: "Choose a photo, frame your face, and save it at passport size.",
  button: "Make photo",
  crop: true,
  cropLabel: "Frame the face",
  cropRatio: (values) => passportSize(values)[0] / passportSize(values)[1],
  footnote: "This sizes the photo. It does not check official rules or change the background.",
  fields: [
    { key: "size", label: "Photo size", type: "segmented", value: "35x45", options: [{ value: "35x45", label: "35 × 45 mm" }, { value: "us", label: "2 × 2 in" }, { value: "50x70", label: "50 × 70 mm" }, { value: "33x48", label: "33 × 48 mm" }] },
    { key: "layout", label: "Output", type: "segmented", value: "single", options: [{ value: "single", label: "One photo" }, { value: "sheet", label: "4 × 6 in print sheet" }] },
  ],
  preview: preview(drawPassport),
  blocked: ({ box }) => (box ? null : "Waiting for the picture to load…"),
  run: ({ job, file, values, box }) => {
    const output = name(file, values.layout === "sheet" ? "-passport-sheet" : "-passport", "jpg");
    void job.runCustom(output, async ({ setStatus }) => {
      setStatus("Drawing the photo…");
      const image = await loadImage(file);
      try {
        const blob = await canvasToBlob(drawPassport([image], values, box, Infinity), "jpeg", 0.95);
        return { blob: new Blob([setJpegDpi(new Uint8Array(await blob.arrayBuffer()), 300) as BlobPart], { type: "image/jpeg" }) };
      } finally {
        image.release();
      }
    });
  },
};

const make = (spec: Spec) => () => <SpecTool spec={spec} />;
export const ImageToPdfTool = make(pdf);
export const CollageTool = make(collage);
export const CombineImagesTool = make(combine);
export const MemeTool = make(meme);
export const PhotoTextTool = make(photoText);
export const RoundCornersTool = make(rounded);
export const ImageFiltersTool = make(filters);
export const FaviconTool = make(favicon);
export const GridSplitTool = make(grid);
export const PassportPhotoTool = make(passport);
