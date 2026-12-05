import { runFFmpegJob } from "../../lib/ffmpeg";
import { baseName, extensionOf } from "../../lib/format";
import { renderTextMark } from "../../lib/watermark";
import {
  buildFadeArgs,
  buildFreezeArgs,
  buildHideRegionArgs,
  buildPipArgs,
  buildSideBySideArgs,
  buildVideoFilterArgs,
  buildVideoFramesArgs,
  buildVideoTextArgs,
  buildVideoVolumeArgs,
  colourFilters,
  evenCropFilter,
  type Corner,
  type Cover,
  type Look,
  type SoundChoice,
  type TextPlace,
} from "../../lib/video-more-args";
import { SpecTool, type RunContext, type Spec, type Values } from "./SpecTool";

const VIDEO = { accept: "video/*", dropKind: "video" as const, hint: "MP4, MOV, WebM, MKV, or AVI." };
const FOOTNOTE = "Output: MP4 · H.264 + AAC";
const name = (file: File, suffix: string, ext = "mp4") => `${baseName(file.name)}${suffix}.${ext}`;
const filtered = (context: RunContext, suffix: string, filters: string[]) => {
  const output = name(context.file, suffix);
  void context.job.runMulti(output, [context.file], ({ names }) => buildVideoFilterArgs(names[0], output, filters));
};
const NEEDS_LENGTH = "The length of this video could not be read. Convert it to MP4 first.";
const NEEDS_SIZE = "This browser cannot show this video. Convert it to MP4 first.";

const crop: Spec = {
  ...VIDEO,
  idle: "Choose a video, drag the box over the part to keep, and crop it.",
  button: "Crop video",
  footnote: FOOTNOTE,
  crop: true,
  blocked: ({ box }) => (box ? null : NEEDS_SIZE),
  run: (context) => {
    if (context.box) filtered(context, "-cropped", [evenCropFilter(context.box)]);
  },
};

const text: Spec = {
  ...VIDEO,
  idle: "Choose a video, type your words, and choose when they show.",
  button: "Add text",
  footnote: FOOTNOTE,
  fields: [
    { key: "text", label: "Your text", type: "text", value: "", placeholder: "Type up to four lines" },
    { key: "place", label: "Position", type: "segmented", value: "bottom", options: [{ value: "top", label: "Top" }, { value: "middle", label: "Middle" }, { value: "bottom", label: "Bottom" }] },
    { key: "width", label: "Text width", type: "range", value: 60, min: 20, max: 95, step: 5, unit: "%" },
    { key: "color", label: "Colour", type: "color", value: "#ffffff" },
    { key: "outline", label: "Dark outline", type: "check", value: true },
    { key: "from", label: "Show from (seconds)", type: "number", value: 0, min: 0, step: 0.5 },
    { key: "to", label: "Show until (seconds)", type: "number", value: 0, min: 0, step: 0.5, note: "0 keeps the text on to the end." },
  ],
  blocked: ({ values }) =>
    !String(values.text).trim() ? "Type the text first." : Number(values.to) > 0 && Number(values.to) <= Number(values.from) ? "The end time must be after the start time." : null,
  run: ({ job, file, values, size }) => {
    const output = name(file, "-text");
    void job.runCustom(output, async ({ signal, setProgress }) => {
      const mark = await renderTextMark({ text: String(values.text), color: String(values.color), bold: true, outline: Boolean(values.outline) });
      const blob = await runFFmpegJob({
        inputs: [file, new File([mark], "mark.png", { type: "image/png" })],
        outputName: output,
        probe: true,
        build: ({ names, infos }) =>
          buildVideoTextArgs(names[0], names[1], output, {
            width: ((size?.width || infos[0].width || 1280) * Number(values.width)) / 100,
            place: values.place as TextPlace,
            from: Number(values.from),
            to: Number(values.to),
          }),
        signal,
        onProgress: setProgress,
      });
      return { blob };
    });
  },
};

const volume: Spec = {
  ...VIDEO,
  idle: "Choose a video and make its sound quieter or louder.",
  button: "Change volume",
  footnote: "The picture is copied as it is when the format allows it.",
  fields: [{ key: "percent", label: "Volume", type: "chips", value: 150, options: [25, 50, 75, 125, 150, 200, 300].map((v) => ({ value: v, label: `${v}%` })) }],
  run: ({ job, file, values }) => {
    const extension = extensionOf(file.name);
    // These containers hold AAC sound beside the untouched picture. Anything else becomes a new MP4.
    const copy = ["mp4", "m4v", "mov", "mkv"].includes(extension);
    const output = name(file, "-volume", copy ? extension : "mp4");
    void job.runMulti(
      output,
      [file],
      ({ names, infos }) => {
        if (!infos[0].hasAudio) throw new Error("This video has no sound to change.");
        return buildVideoVolumeArgs(names[0], output, Number(values.percent), copy);
      },
      { probe: true },
    );
  },
};

const looks = (values: Values) => colourFilters(Number(values.brightness), Number(values.contrast), Number(values.saturation), values.look as Look);

const filters: Spec = {
  ...VIDEO,
  idle: "Choose a video and adjust its light and colour.",
  button: "Apply to video",
  footnote: FOOTNOTE,
  fields: [
    { key: "brightness", label: "Brightness", type: "range", value: 0, min: -60, max: 60, step: 5 },
    { key: "contrast", label: "Contrast", type: "range", value: 100, min: 50, max: 180, step: 5, unit: "%" },
    { key: "saturation", label: "Colour strength", type: "range", value: 100, min: 0, max: 200, step: 5, unit: "%" },
    { key: "look", label: "Look", type: "segmented", value: "none", options: [{ value: "none", label: "As filmed" }, { value: "mono", label: "Black and white" }, { value: "sepia", label: "Sepia" }] },
  ],
  blocked: ({ values }) => (looks(values).length ? null : "Move a setting or pick a look first."),
  preview: ({ values }) => (
    <p className="settings-note">{looks(values).length ? "Save, then check the preview of the result." : "Nothing is changed yet."}</p>
  ),
  run: (context) => filtered(context, "-adjusted", looks(context.values)),
};

const fade: Spec = {
  ...VIDEO,
  idle: "Choose a video and fade it in, out, or both.",
  button: "Add fade",
  footnote: FOOTNOTE,
  fields: [
    { key: "fadeIn", label: "Fade in at the start", type: "check", value: true },
    { key: "fadeOut", label: "Fade out at the end", type: "check", value: true },
    { key: "seconds", label: "Fade length", type: "chips", value: 1, options: [0.5, 1, 2, 3].map((v) => ({ value: v, label: `${v} s` })) },
    { key: "color", label: "Fade colour", type: "segmented", value: "black", options: [{ value: "black", label: "Black" }, { value: "white", label: "White" }] },
  ],
  blocked: ({ values }) => (values.fadeIn || values.fadeOut ? null : "Choose fade in, fade out, or both."),
  run: ({ job, file, values, duration }) => {
    const output = name(file, "-fade");
    void job.runMulti(
      output,
      [file],
      ({ names, infos }) => {
        const length = infos[0].duration || duration;
        if (!length) throw new Error(NEEDS_LENGTH);
        return buildFadeArgs({ input: names[0], output, duration: length, seconds: Number(values.seconds), fadeIn: Boolean(values.fadeIn), fadeOut: Boolean(values.fadeOut), color: values.color as "black" | "white", hasAudio: infos[0].hasAudio });
      },
      { probe: true },
    );
  },
};

const fps: Spec = {
  ...VIDEO,
  idle: "Choose a video and set its frames per second.",
  button: "Change frame rate",
  footnote: FOOTNOTE,
  fields: [{ key: "fps", label: "Frames per second", type: "chips", value: 30, options: [12, 15, 24, 25, 30, 50, 60].map((v) => ({ value: v, label: `${v}` })), note: "Raising the number repeats frames. It does not make motion smoother." }],
  run: (context) => filtered(context, `-${context.values.fps}fps`, [`fps=${context.values.fps}`]),
};

const MAX_FRAMES = 900;
const frames: Spec = {
  ...VIDEO,
  idle: "Choose a video and save its frames as pictures in a ZIP file.",
  button: "Export frames",
  footnote: `At most ${MAX_FRAMES} pictures in one go.`,
  fields: [
    { key: "rate", label: "Which frames", type: "segmented", value: 1, options: [{ value: 0.2, label: "Every 5 s" }, { value: 1, label: "Every second" }, { value: 5, label: "5 a second" }, { value: 0, label: "Every frame" }] },
    { key: "format", label: "Picture format", type: "segmented", value: "jpg", options: [{ value: "jpg", label: "JPG" }, { value: "png", label: "PNG" }] },
  ],
  blocked: ({ values, duration }) => {
    const rate = Number(values.rate) || 30;
    return duration * rate > MAX_FRAMES ? `That would be more than ${MAX_FRAMES} pictures. Choose fewer frames, or trim the video first.` : null;
  },
  run: ({ job, file, values }) => {
    const output = name(file, "-frames", "zip");
    const format = values.format as "jpg" | "png";
    void job.runMulti(output, [file], ({ names }) => buildVideoFramesArgs(names[0], Number(values.rate), format, MAX_FRAMES), { collect: /^frame-\d+\.(jpg|png)$/ });
  },
};

const SOUND = [{ value: "first", label: "First clip" }, { value: "second", label: "Second clip" }, { value: "both", label: "Both" }, { value: "none", label: "No sound" }];
const TWO = { min: 2, max: 2, add: "Add the second video" };

const side: Spec = {
  ...VIDEO,
  hint: "Choose two videos. The first goes on the left or on top.",
  idle: "Choose two videos to play them together in one picture.",
  button: "Join side by side",
  footnote: FOOTNOTE,
  many: TWO,
  fields: [
    { key: "layout", label: "Layout", type: "segmented", value: "side", options: [{ value: "side", label: "Left and right" }, { value: "stack", label: "Top and bottom" }] },
    { key: "sound", label: "Sound", type: "segmented", value: "first", options: SOUND },
    { key: "stop", label: "Stop when the shorter video ends", type: "check", value: false },
  ],
  run: ({ job, files, values, size }) => {
    const output = name(files[0], "-side-by-side");
    const layout = values.layout as "side" | "stack";
    const edge = Math.min(720, (layout === "side" ? size?.height : size?.width) || 480);
    void job.runMulti(
      output,
      files,
      ({ names, infos }) => buildSideBySideArgs({ first: names[0], second: names[1], output, layout, edge, sound: values.sound as SoundChoice, hasAudio: [infos[0].hasAudio, infos[1].hasAudio], stopAtShorter: Boolean(values.stop) }),
      { probe: true },
    );
  },
};

const pip: Spec = {
  ...VIDEO,
  hint: "Choose the main video first, then the small one.",
  idle: "Choose a main video and a second one to show in a corner.",
  button: "Make picture-in-picture",
  footnote: FOOTNOTE,
  many: TWO,
  fields: [
    { key: "corner", label: "Corner", type: "segmented", value: "br", options: [{ value: "tl", label: "Top left" }, { value: "tr", label: "Top right" }, { value: "bl", label: "Bottom left" }, { value: "br", label: "Bottom right" }] },
    { key: "width", label: "Small video width", type: "range", value: 30, min: 15, max: 60, step: 5, unit: "%" },
    { key: "sound", label: "Sound", type: "segmented", value: "first", options: SOUND.map((o) => ({ ...o, label: o.label.replace("First clip", "Main").replace("Second clip", "Small") })) },
  ],
  run: ({ job, files, values, size, duration }) => {
    const output = name(files[0], "-pip");
    void job.runMulti(
      output,
      files,
      ({ names, infos }) => {
        const width = size?.width || infos[0].width || 1280;
        return buildPipArgs({ main: names[0], inset: names[1], output, width: (width * Number(values.width)) / 100, corner: values.corner as Corner, margin: width * 0.025, sound: values.sound as SoundChoice, hasAudio: [infos[0].hasAudio, infos[1].hasAudio], duration: infos[0].duration || duration });
      },
      { probe: true },
    );
  },
};

const hide: Spec = {
  ...VIDEO,
  idle: "Choose a video, put the box over what to hide, and cover it.",
  button: "Hide this area",
  footnote: "The box stays in one place for the whole video. It does not follow movement.",
  crop: true,
  cropLabel: "Area to hide",
  startBox: ({ width, height }) => ({ x: width * 0.35, y: height * 0.35, w: width * 0.3, h: height * 0.3 }),
  fields: [{ key: "cover", label: "How to hide it", type: "segmented", value: "blur", options: [{ value: "blur", label: "Blur" }, { value: "pixel", label: "Pixelate" }, { value: "box", label: "Black box" }], note: "For passwords and other secrets, use the black box." }],
  blocked: ({ box }) => (box ? null : NEEDS_SIZE),
  run: ({ job, file, values, box }) => {
    if (!box) return;
    const output = name(file, "-hidden");
    void job.runMulti(output, [file], ({ names }) => buildHideRegionArgs(names[0], output, box, values.cover as Cover));
  },
};

const freeze: Spec = {
  ...VIDEO,
  idle: "Choose a video, pick a moment, and hold the picture there.",
  button: "Add freeze frame",
  footnote: FOOTNOTE,
  fields: [
    { key: "at", label: "Freeze at (seconds)", type: "number", value: 1, min: 0, step: 0.1 },
    { key: "hold", label: "Hold for", type: "chips", value: 2, options: [1, 2, 3, 5, 10].map((v) => ({ value: v, label: `${v} s` })) },
  ],
  blocked: ({ values, duration }) => (duration > 0 && Number(values.at) >= duration ? `The video is ${duration.toFixed(1)} s long. Choose an earlier moment.` : null),
  run: ({ job, file, values }) => {
    const output = name(file, "-freeze");
    void job.runMulti(output, [file], ({ names, infos }) => buildFreezeArgs(names[0], output, Number(values.at), Number(values.hold), infos[0].hasAudio), { probe: true });
  },
};

const make = (spec: Spec) => () => <SpecTool spec={spec} />;
export const CropVideoTool = make(crop);
export const VideoTextTool = make(text);
export const VideoVolumeTool = make(volume);
export const VideoFiltersTool = make(filters);
export const FadeVideoTool = make(fade);
export const FrameRateTool = make(fps);
export const VideoFramesTool = make(frames);
export const SideBySideTool = make(side);
export const PipTool = make(pip);
export const HideInVideoTool = make(hide);
export const FreezeFrameTool = make(freeze);
