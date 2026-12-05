/**
 * FFmpeg arguments for the GIF tools. Pure functions, so each command can be unit-tested. Editing a GIF means
 * building a new colour palette; `reserve_transparent` (on by default) keeps see-through areas see-through.
 */
export const PALETTE = "split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5";

const gifOut = (output: string) => ["-loop", "0", "-y", output];

const PALETTE_GEN = "palettegen=stats_mode=diff";
const PALETTE_USE = "paletteuse=dither=bayer:bayer_scale=5";

/**
 * One input, a chain of filters, then a fresh palette. The file is read twice, once to choose the colours and once to
 * draw with them: splitting one read would hold every frame in memory, which fails on a long GIF.
 */
export function buildGifFilterArgs(input: string, output: string, filters: string[]): string[] {
  const chain = filters.join(",") || "null";
  const graph = `[0:v]${chain},${PALETTE_GEN}[p];[1:v]${chain}[v];[v][p]${PALETTE_USE}`;
  return ["-i", input, "-i", input, "-filter_complex", graph, ...gifOut(output)];
}

export function cropFilter(box: { x: number; y: number; w: number; h: number }): string {
  return `crop=${Math.max(1, Math.round(box.w))}:${Math.max(1, Math.round(box.h))}:${Math.max(0, Math.round(box.x))}:${Math.max(0, Math.round(box.y))}`;
}

export type Turn = "none" | "right" | "half" | "left";

export function turnFilters(turn: Turn, mirror: boolean, upsideDown: boolean): string[] {
  const filters: string[] = [];
  if (turn === "right") filters.push("transpose=1");
  if (turn === "left") filters.push("transpose=2");
  if (turn === "half") filters.push("hflip", "vflip");
  if (mirror) filters.push("hflip");
  if (upsideDown) filters.push("vflip");
  return filters;
}

export function buildReverseGifArgs(input: string, output: string, boomerang: boolean): string[] {
  const graph = boomerang
    ? `[0:v]split[f][r];[r]reverse[back];[f][back]concat=n=2:v=1,${PALETTE}`
    : `[0:v]reverse,${PALETTE}`;
  return ["-i", input, "-filter_complex", graph, ...gifOut(output)];
}

/**
 * Changes how fast the frames follow each other. Browsers slow down GIF frames shorter than 20 ms, so the result
 * is held to 50 frames a second, dropping frames when needed rather than playing slower than asked.
 */
export function buildGifSpeedArgs(input: string, output: string, speed: number, sourceFps: number): string[] {
  const fps = Math.min(50, Math.max(1, (sourceFps > 0 ? sourceFps : 10) * speed));
  return buildGifFilterArgs(input, output, [`setpts=PTS/${speed}`, `fps=${Number(fps.toFixed(3))}`]);
}

export type TextPlace = "top" | "middle" | "bottom";

export function buildGifTextArgs(input: string, mark: string, output: string, width: number, place: TextPlace): string[] {
  const y = place === "top" ? "main_h*0.04" : place === "middle" ? "(main_h-overlay_h)/2" : "main_h-overlay_h-main_h*0.04";
  const overlay = `overlay=x=(main_w-overlay_w)/2:y=${y}`;
  // Read twice, for the same reason as buildGifFilterArgs.
  const graph = `[1:v]scale=${Math.max(16, Math.round(width))}:-1,split[t1][t2];[0:v][t1]${overlay},${PALETTE_GEN}[p];[2:v][t2]${overlay}[v];[v][p]${PALETTE_USE}`;
  return ["-i", input, "-i", mark, "-i", input, "-filter_complex", graph, ...gifOut(output)];
}

export function buildGifFramesArgs(input: string): string[] {
  return ["-i", input, "-vsync", "0", "frame-%04d.png"];
}

/** Pictures named frame000.png, frame001.png, … in one folder, each shown for `seconds`. */
export function buildGifMakerArgs(pattern: string, output: string, seconds: number, loop: boolean): string[] {
  const rate = Number((1 / seconds).toFixed(4));
  return ["-framerate", String(rate), "-i", pattern, "-vf", PALETTE, "-loop", loop ? "0" : "-1", "-final_delay", String(Math.round(seconds * 100)), "-y", output];
}

export function buildGifToWebpArgs(input: string, output: string, quality: number): string[] {
  return ["-i", input, "-c:v", "libwebp", "-lossless", "0", "-q:v", String(Math.round(quality)), "-loop", "0", "-an", "-vsync", "0", "-y", output];
}

export function buildGifToApngArgs(input: string, output: string): string[] {
  return ["-i", input, "-f", "apng", "-plays", "0", "-y", output];
}

export function buildToGifArgs(input: string, output: string): string[] {
  return buildGifFilterArgs(input, output, []);
}

/** The list file for frames with their own durations. */
export function concatList(durations: number[], name: (index: number) => string): string {
  const lines = durations.flatMap((seconds, index) => [`file '${name(index)}'`, `duration ${Math.max(0.02, seconds).toFixed(3)}`]);
  return `${lines.join("\n")}\n`;
}

/** The list cannot time the last frame, so its delay is given to the GIF writer, in hundredths of a second. */
export function buildFramesToGifArgs(list: string, output: string, lastSeconds: number): string[] {
  return ["-f", "concat", "-safe", "0", "-i", list, "-vf", PALETTE, "-vsync", "0", "-final_delay", String(Math.max(2, Math.round(lastSeconds * 100))), ...gifOut(output)];
}
