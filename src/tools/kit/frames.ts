import { canvasToBlob, loadImage } from "../../lib/image";

/** Pictures drawn onto frames of one size, as PNG files named in order, so FFmpeg can read them as a sequence. */
export async function uniformFrames(files: File[], width: number, background: string | null, signal: AbortSignal): Promise<{ frames: Blob[]; width: number; height: number }> {
  const frames: Blob[] = [];
  let height = 0;
  const canvas = document.createElement("canvas");
  for (const file of files) {
    if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
    const loaded = await loadImage(file);
    try {
      if (!height) {
        const w = Math.min(width, loaded.width);
        height = Math.max(2, Math.round((loaded.height * w) / loaded.width));
        canvas.width = w;
        canvas.height = height;
      }
      const context = canvas.getContext("2d");
      if (!context) throw new Error("The browser could not create a canvas.");
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (background) {
        context.fillStyle = background;
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      // Pictures of another shape are fitted inside the first picture's frame, never stretched.
      const scale = Math.min(canvas.width / loaded.width, canvas.height / loaded.height);
      const w = loaded.width * scale;
      const h = loaded.height * scale;
      context.imageSmoothingQuality = "high";
      context.drawImage(loaded.source, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
      frames.push(await canvasToBlob(canvas, "png"));
    } finally {
      loaded.release();
    }
  }
  return { frames, width: canvas.width, height: canvas.height };
}

interface DecoderLike {
  tracks: { ready: Promise<void>; selectedTrack: { frameCount: number } | null };
  completed: Promise<void>;
  decode: (options: { frameIndex: number }) => Promise<{ image: { displayWidth: number; displayHeight: number; duration: number | null; close: () => void } }>;
  close: () => void;
}

const MAX_FRAMES = 600;

/**
 * Splits an animated WebP into PNG frames with the browser's own decoder, because the FFmpeg build cannot read
 * animated WebP. Chrome, Edge and Firefox have it; Safari does not yet.
 */
export async function webpFrames(file: File, signal: AbortSignal, onProgress: (value: number) => void): Promise<{ frames: Blob[]; durations: number[] }> {
  const Decoder = (globalThis as unknown as { ImageDecoder?: new (init: { data: ArrayBuffer; type: string }) => DecoderLike }).ImageDecoder;
  if (!Decoder) throw new Error("This browser cannot read animated WebP. Use a current Chrome, Edge, or Firefox.");
  const decoder = new Decoder({ data: await file.arrayBuffer(), type: "image/webp" });
  try {
    await decoder.tracks.ready;
    await decoder.completed;
    const count = decoder.tracks.selectedTrack?.frameCount ?? 0;
    if (count < 1) throw new Error("No picture was found in this file.");
    if (count > MAX_FRAMES) throw new Error(`This animation has ${count} frames. The limit here is ${MAX_FRAMES}.`);
    const canvas = document.createElement("canvas");
    const frames: Blob[] = [];
    const durations: number[] = [];
    for (let index = 0; index < count; index += 1) {
      if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
      const { image } = await decoder.decode({ frameIndex: index });
      canvas.width = image.displayWidth;
      canvas.height = image.displayHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("The browser could not create a canvas.");
      context.drawImage(image as unknown as CanvasImageSource, 0, 0);
      // Durations are in microseconds; a still picture reports none.
      durations.push(image.duration ? image.duration / 1_000_000 : 0.1);
      image.close();
      frames.push(await canvasToBlob(canvas, "png"));
      onProgress((index + 1) / count);
    }
    return { frames, durations };
  } finally {
    decoder.close();
  }
}
