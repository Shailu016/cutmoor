import { baseName } from "../../lib/format";
import {
  buildFramesToGifArgs,
  buildGifFilterArgs,
  buildGifFramesArgs,
  buildGifMakerArgs,
  buildGifSpeedArgs,
  buildGifTextArgs,
  buildGifToApngArgs,
  buildGifToWebpArgs,
  buildReverseGifArgs,
  buildToGifArgs,
  concatList,
  cropFilter,
  turnFilters,
  type TextPlace,
  type Turn,
} from "../../lib/gif-more-args";
import { runFFmpegJob } from "../../lib/ffmpeg";
import { renderTextMark } from "../../lib/watermark";
import { SpecTool, type RunContext, type Spec } from "./SpecTool";
import { uniformFrames, webpFrames } from "./frames";

const GIF = { accept: "image/gif,.gif", dropKind: "image" as const, hint: "An animated .gif file." };
const name = (file: File, suffix: string, ext = "gif") => `${baseName(file.name)}${suffix}.${ext}`;
const simple = (context: RunContext, output: string, args: (input: string) => string[]) =>
  void context.job.runMulti(output, [context.file], ({ names }) => args(names[0]));
const frameName = (index: number) => `frame${String(index).padStart(3, "0")}.png`;

const maker: Spec = {
  accept: "image/*,.heic,.heif",
  dropKind: "image",
  hint: "Choose two or more pictures. They play in the order of the list.",
  idle: "Choose your pictures, set how long each one shows, and make a GIF on your device.",
  button: "Make GIF",
  many: { min: 2, max: 100, add: "Add more pictures" },
  fields: [
    { key: "seconds", label: "Time per picture", type: "chips", value: 0.5, options: [0.1, 0.2, 0.5, 1, 2].map((v) => ({ value: v, label: `${v} s` })) },
    { key: "width", label: "Width", type: "chips", value: 480, options: [240, 320, 480, 640, 800].map((v) => ({ value: v, label: `${v} px` })), note: "The shape follows the first picture. Others are fitted inside it." },
    { key: "loop", label: "Loop forever", type: "check", value: true },
  ],
  run: ({ job, files, values }) => {
    const output = "animation.gif";
    void job.runCustom(output, async ({ signal, setProgress, setStatus }) => {
      setStatus("Preparing the pictures…");
      const { frames } = await uniformFrames(files, Number(values.width), null, signal);
      setStatus("Building the GIF…");
      const blob = await runFFmpegJob({
        inputs: frames,
        inputNames: frames.map((_, index) => frameName(index)),
        outputName: output,
        build: ({ names }) => buildGifMakerArgs(names[0].replace(/frame000\.png$/, "frame%03d.png"), output, Number(values.seconds), Boolean(values.loop)),
        signal,
        onProgress: setProgress,
      });
      return { blob };
    });
  },
};

const crop: Spec = {
  ...GIF,
  idle: "Choose a GIF, drag the box over the part to keep, and crop every frame.",
  button: "Crop GIF",
  crop: true,
  blocked: ({ box }) => (box ? null : "Waiting for the picture to load…"),
  run: (context) => {
    if (!context.box) return;
    simple(context, name(context.file, "-cropped"), (input) => buildGifFilterArgs(input, name(context.file, "-cropped"), [cropFilter(context.box!)]));
  },
};

const rotate: Spec = {
  ...GIF,
  idle: "Choose a GIF, pick a turn or a mirror, and save the new animation.",
  button: "Apply to GIF",
  fields: [
    { key: "turn", label: "Turn", type: "segmented", value: "right", options: [{ value: "none", label: "No turn" }, { value: "right", label: "90° right" }, { value: "half", label: "180°" }, { value: "left", label: "90° left" }] },
    { key: "mirror", label: "Mirror left to right", type: "check", value: false },
    { key: "upside", label: "Flip top to bottom", type: "check", value: false },
  ],
  blocked: ({ values }) => (turnFilters(values.turn as Turn, Boolean(values.mirror), Boolean(values.upside)).length ? null : "Choose a turn or a mirror first."),
  run: (context) => {
    const { values, file } = context;
    const filters = turnFilters(values.turn as Turn, Boolean(values.mirror), Boolean(values.upside));
    simple(context, name(file, "-turned"), (input) => buildGifFilterArgs(input, name(file, "-turned"), filters));
  },
};

const reverse: Spec = {
  ...GIF,
  idle: "Choose a GIF to play it backwards.",
  button: "Reverse GIF",
  fields: [{ key: "boomerang", label: "Boomerang: forwards, then backwards", type: "check", value: false }],
  run: (context) => {
    const output = name(context.file, context.values.boomerang ? "-boomerang" : "-reversed");
    simple(context, output, (input) => buildReverseGifArgs(input, output, Boolean(context.values.boomerang)));
  },
};

const speed: Spec = {
  ...GIF,
  idle: "Choose a GIF and a speed.",
  button: "Change speed",
  fields: [{ key: "speed", label: "Speed", type: "chips", value: 2, options: [0.25, 0.5, 0.75, 1.5, 2, 4].map((v) => ({ value: v, label: `${v}×` })) }],
  run: ({ job, file, values }) => {
    const output = name(file, `-${values.speed}x`);
    void job.runMulti(output, [file], ({ names, infos }) => buildGifSpeedArgs(names[0], output, Number(values.speed), infos[0].fps), { probe: true });
  },
};

const text: Spec = {
  ...GIF,
  idle: "Choose a GIF, type a caption, and it is drawn on every frame.",
  button: "Add text",
  fields: [
    { key: "text", label: "Your text", type: "text", value: "", placeholder: "Type a caption" },
    { key: "place", label: "Position", type: "segmented", value: "bottom", options: [{ value: "top", label: "Top" }, { value: "middle", label: "Middle" }, { value: "bottom", label: "Bottom" }] },
    { key: "width", label: "Text width", type: "range", value: 80, min: 20, max: 100, unit: "%" },
    { key: "color", label: "Colour", type: "color", value: "#ffffff" },
    { key: "outline", label: "Dark outline", type: "check", value: true },
  ],
  blocked: ({ values, size }) => (!String(values.text).trim() ? "Type the text first." : size ? null : "Waiting for the picture to load…"),
  run: ({ job, file, values, size }) => {
    const output = name(file, "-text");
    void job.runCustom(output, async ({ signal, setProgress }) => {
      const mark = await renderTextMark({ text: String(values.text), color: String(values.color), bold: true, outline: Boolean(values.outline) });
      const blob = await runFFmpegJob({
        inputs: [file, mark],
        inputNames: ["in0.gif", "text.png"],
        outputName: output,
        build: ({ names }) => buildGifTextArgs(names[0], names[1], output, (size!.width * Number(values.width)) / 100, values.place as TextPlace),
        signal,
        onProgress: setProgress,
      });
      return { blob };
    });
  },
};

const split: Spec = {
  ...GIF,
  idle: "Choose a GIF to save each frame as a PNG picture, all in one ZIP file.",
  button: "Split into frames",
  run: ({ job, file }) => void job.runMulti(name(file, "-frames", "zip"), [file], ({ names }) => buildGifFramesArgs(names[0]), { collect: /^frame-\d+\.png$/ }),
};

const webp: Spec = {
  accept: "image/webp,image/gif,.webp,.gif",
  dropKind: "image",
  hint: "An animated .webp or .gif file. The other format comes out.",
  idle: "Choose a WebP or a GIF. A WebP becomes a GIF, and a GIF becomes an animated WebP.",
  button: "Convert",
  fields: [{ key: "quality", label: "WebP quality (GIF input only)", type: "range", value: 80, min: 30, max: 100 }],
  run: (context) => {
    const { job, file, values } = context;
    if (/\.gif$/i.test(file.name) || file.type === "image/gif") {
      const output = name(file, "", "webp");
      simple(context, output, (input) => buildGifToWebpArgs(input, output, Number(values.quality)));
      return;
    }
    const output = name(file, "");
    void job.runCustom(output, async ({ signal, setProgress, setStatus }) => {
      setStatus("Reading the WebP frames…");
      const { frames, durations } = await webpFrames(file, signal, setProgress);
      setStatus("Building the GIF…");
      const list = new Blob([concatList(durations, frameName)], { type: "text/plain" });
      const blob = await runFFmpegJob({
        inputs: [list, ...frames],
        inputNames: ["list.txt", ...frames.map((_, index) => frameName(index))],
        outputName: output,
        build: ({ names }) => buildFramesToGifArgs(names[0], output, durations[durations.length - 1] ?? 0.1),
        signal,
        onProgress: setProgress,
      });
      return { blob };
    });
  },
};

const apng: Spec = {
  accept: "image/gif,image/png,image/apng,.gif,.png,.apng",
  dropKind: "image",
  hint: "A .gif file, or an animated .png (APNG).",
  idle: "Choose a GIF to get an animated PNG, or an APNG to get a GIF.",
  button: "Convert",
  run: (context) => {
    const { file } = context;
    const toApng = /\.gif$/i.test(file.name) || file.type === "image/gif";
    const output = name(file, toApng ? "-animated" : "", toApng ? "png" : "gif");
    simple(context, output, (input) => (toApng ? buildGifToApngArgs(input, output) : buildToGifArgs(input, output)));
  },
};

const make = (spec: Spec) => () => <SpecTool spec={spec} />;
export const GifMakerTool = make(maker);
export const CropGifTool = make(crop);
export const RotateGifTool = make(rotate);
export const ReverseGifTool = make(reverse);
export const GifSpeedTool = make(speed);
export const GifTextTool = make(text);
export const GifFramesTool = make(split);
export const AnimatedWebpTool = make(webp);
export const ApngTool = make(apng);
