/** FFmpeg arguments for the later video tools. Pure functions, so each command can be unit-tested. */

const H264 = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p"];
const AAC = ["-c:a", "aac", "-b:a", "160k"];
const OUT = ["-movflags", "+faststart", "-y"];
/** H.264 with yuv420p needs even sides. */
const EVEN = "scale=trunc(iw/2)*2:trunc(ih/2)*2";

const num = (value: number) => String(Math.round(value * 1000) / 1000);
const even = (value: number) => Math.max(2, Math.floor(value / 2) * 2);

export interface Region {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** One input with a chain of picture filters; the sound, if any, is carried over. */
export function buildVideoFilterArgs(input: string, output: string, filters: string[]): string[] {
  return ["-i", input, "-vf", [...filters, EVEN].join(","), ...H264, ...AAC, ...OUT, output];
}

export function evenCropFilter(box: Region): string {
  return `crop=${even(box.w)}:${even(box.h)}:${Math.max(0, Math.round(box.x))}:${Math.max(0, Math.round(box.y))}`;
}

export type Look = "none" | "mono" | "sepia";

export function colourFilters(brightness: number, contrast: number, saturation: number, look: Look): string[] {
  const filters: string[] = [];
  if (brightness !== 0 || contrast !== 100 || saturation !== 100)
    filters.push(`eq=brightness=${num(brightness / 200)}:contrast=${num(contrast / 100)}:saturation=${num(saturation / 100)}`);
  if (look === "mono") filters.push("hue=s=0");
  if (look === "sepia") filters.push("colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131");
  return filters;
}

export interface FadeOptions {
  input: string;
  output: string;
  duration: number;
  seconds: number;
  fadeIn: boolean;
  fadeOut: boolean;
  color: "black" | "white";
  hasAudio: boolean;
}

export function buildFadeArgs(o: FadeOptions): string[] {
  const length = Math.min(o.seconds, o.duration / 2);
  const start = num(Math.max(0, o.duration - length));
  const video: string[] = [];
  const audio: string[] = [];
  if (o.fadeIn) {
    video.push(`fade=t=in:st=0:d=${num(length)}:color=${o.color}`);
    audio.push(`afade=t=in:st=0:d=${num(length)}`);
  }
  if (o.fadeOut) {
    video.push(`fade=t=out:st=${start}:d=${num(length)}:color=${o.color}`);
    audio.push(`afade=t=out:st=${start}:d=${num(length)}`);
  }
  return ["-i", o.input, "-vf", [...video, EVEN].join(","), ...(o.hasAudio ? ["-af", audio.join(","), ...AAC] : ["-an"]), ...H264, ...OUT, o.output];
}

/** The picture is copied untouched; only the sound is re-encoded. A limiter stops loud parts from clipping. */
export function buildVideoVolumeArgs(input: string, output: string, percent: number, copyPicture: boolean): string[] {
  const filter = percent > 100 ? `volume=${num(percent / 100)},alimiter=limit=0.95:level=disabled` : `volume=${num(percent / 100)}`;
  const picture = copyPicture ? ["-c:v", "copy"] : ["-vf", EVEN, ...H264];
  return ["-i", input, ...picture, "-af", filter, ...AAC, ...OUT, output];
}

export type TextPlace = "top" | "middle" | "bottom";

/** A picture of the text laid over the video between two times. `to` of 0 means to the end. */
export function buildVideoTextArgs(input: string, mark: string, output: string, o: { width: number; place: TextPlace; from: number; to: number }): string[] {
  const y = o.place === "top" ? "main_h*0.06" : o.place === "middle" ? "(main_h-overlay_h)/2" : "main_h-overlay_h-main_h*0.06";
  const when = o.to > 0 ? `between(t,${num(o.from)},${num(o.to)})` : `gte(t,${num(o.from)})`;
  const graph = `[1:v]scale=${even(o.width)}:-1[t];[0:v][t]overlay=x=(main_w-overlay_w)/2:y=${y}:enable='${when}',${EVEN}[v]`;
  return ["-i", input, "-i", mark, "-filter_complex", graph, "-map", "[v]", "-map", "0:a?", ...H264, ...AAC, ...OUT, output];
}

/** Pictures from a video. A rate of 0 keeps every frame. */
export function buildVideoFramesArgs(input: string, rate: number, format: "jpg" | "png", limit: number): string[] {
  const filter = rate > 0 ? ["-vf", `fps=${num(rate)}`] : ["-vsync", "0"];
  // The default optimal Huffman tables stall this encoder build on a series of pictures.
  const quality = format === "jpg" ? ["-q:v", "3", "-huffman", "default"] : [];
  return ["-i", input, ...filter, "-frames:v", String(limit), ...quality, `frame-%05d.${format}`];
}

export type SoundChoice = "first" | "second" | "both" | "none";

export interface SideOptions {
  first: string;
  second: string;
  output: string;
  layout: "side" | "stack";
  /** The shared height for side by side, or the shared width for one above the other. */
  edge: number;
  sound: SoundChoice;
  hasAudio: [boolean, boolean];
  stopAtShorter: boolean;
}

function soundArgs(sound: SoundChoice, hasAudio: [boolean, boolean], shortest: boolean): { graph: string; map: string[] } {
  const use = ([0, 1] as const).filter((i) => hasAudio[i] && (sound === "both" || sound === (i === 0 ? "first" : "second")));
  if (use.length === 2) return { graph: `;[0:a][1:a]amix=inputs=2:duration=${shortest ? "shortest" : "longest"}[a]`, map: ["-map", "[a]", ...AAC] };
  if (use.length === 1) return { graph: "", map: ["-map", `${use[0]}:a`, ...AAC] };
  return { graph: "", map: ["-an"] };
}

export function buildSideBySideArgs(o: SideOptions): string[] {
  const size = o.layout === "side" ? `-2:${even(o.edge)}` : `${even(o.edge)}:-2`;
  const stack = o.layout === "side" ? "hstack" : "vstack";
  const prepare = (i: number) => `[${i}:v]scale=${size},setsar=1,fps=30[v${i}]`;
  const audio = soundArgs(o.sound, o.hasAudio, o.stopAtShorter);
  const graph = `${prepare(0)};${prepare(1)};[v0][v1]${stack}=inputs=2${o.stopAtShorter ? ":shortest=1" : ""},${EVEN}[v]${audio.graph}`;
  return ["-i", o.first, "-i", o.second, "-filter_complex", graph, "-map", "[v]", ...audio.map, ...H264, ...(o.stopAtShorter ? ["-shortest"] : []), ...OUT, o.output];
}

export type Corner = "tl" | "tr" | "bl" | "br";

export function buildPipArgs(o: { main: string; inset: string; output: string; width: number; corner: Corner; margin: number; sound: SoundChoice; hasAudio: [boolean, boolean]; duration: number }): string[] {
  const m = Math.max(0, Math.round(o.margin));
  const x = o.corner.endsWith("l") ? String(m) : `main_w-overlay_w-${m}`;
  const y = o.corner.startsWith("t") ? String(m) : `main_h-overlay_h-${m}`;
  const audio = soundArgs(o.sound, o.hasAudio, false);
  const graph = `[1:v]scale=${even(o.width)}:-2,setsar=1[s];[0:v][s]overlay=x=${x}:y=${y}:eof_action=pass,${EVEN}[v]${audio.graph}`;
  const length = o.duration > 0 ? ["-t", num(o.duration)] : [];
  return ["-i", o.main, "-i", o.inset, "-filter_complex", graph, "-map", "[v]", ...audio.map, ...H264, ...length, ...OUT, o.output];
}

export type Cover = "blur" | "pixel" | "box";

/** Hides one fixed rectangle for the whole clip. */
export function buildHideRegionArgs(input: string, output: string, box: Region, cover: Cover): string[] {
  const w = even(box.w);
  const h = even(box.h);
  const x = Math.max(0, Math.round(box.x));
  const y = Math.max(0, Math.round(box.y));
  const sound = ["-map", "0:a?", ...AAC];
  if (cover === "box") return ["-i", input, "-vf", `drawbox=x=${x}:y=${y}:w=${w}:h=${h}:color=black:t=fill,${EVEN}`, ...H264, ...AAC, ...OUT, output];
  const hide =
    cover === "pixel"
      ? `scale=${Math.max(2, Math.round(w / 20))}:${Math.max(2, Math.round(h / 20))},scale=${w}:${h}:flags=neighbor`
      : // The radius may not pass half the smaller side, and the colour planes are half that size again.
        `boxblur=${Math.max(1, Math.min(24, Math.floor(Math.min(w, h) / 4) - 1))}:3`;
  const graph = `[0:v]split[base][cut];[cut]crop=${w}:${h}:${x}:${y},${hide}[hid];[base][hid]overlay=${x}:${y},${EVEN}[v]`;
  return ["-i", input, "-filter_complex", graph, "-map", "[v]", ...sound, ...H264, ...OUT, output];
}

/** Holds the picture at one moment for a while, with silence, then carries on. */
export function buildFreezeArgs(input: string, output: string, at: number, hold: number, hasAudio: boolean): string[] {
  const t = num(Math.max(0.05, at));
  const d = num(hold);
  let graph = `[0:v]split[v1][v2];[v1]trim=end=${t},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=${d}[a];[v2]trim=start=${t},setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,${EVEN}[v]`;
  if (hasAudio) graph += `;[0:a]asplit[s1][s2];[s1]atrim=end=${t},asetpts=PTS-STARTPTS,apad=pad_dur=${d}[c];[s2]atrim=start=${t},asetpts=PTS-STARTPTS[e];[c][e]concat=n=2:v=0:a=1[s]`;
  return ["-i", input, "-filter_complex", graph, "-map", "[v]", ...(hasAudio ? ["-map", "[s]", ...AAC] : ["-an"]), ...H264, ...OUT, output];
}
