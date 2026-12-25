import { useEffect, useMemo, useState } from "react";
import { RotateCw } from "lucide-react";
import { Chips, FieldError, RunButton, Segmented, SettingsHead } from "../../components/Controls";
import { FileDrop } from "../../components/FileDrop";
import { ImageJobPanel } from "../../components/ImageJobPanel";
import { PictureStage } from "../../components/PictureStage";
import { useImageJob } from "../../hooks/useImageJob";
import { clampBox, largestBox, refitBox, type Box } from "../../lib/crop";
import { formatBytes } from "../../lib/format";
import {
  byteRange,
  CHECKED,
  cmToPixels,
  FILE_NAME,
  fitJpeg,
  FORM_PRESETS,
  isInkOnPaper,
  limitsProblem,
  SUBJECT_LABEL,
  whitenPaper,
  type FormRule,
  type Subject,
} from "../../lib/form-photo";
import { canvasToBlob, createPreview, MAX_CANVAS_EDGE, MAX_CANVAS_PIXELS, type LoadedImage } from "../../lib/image";
import { setJpegDpi } from "../../lib/image-more-args";
import { isNumberDraft } from "../../lib/number-input";

const OWN = "own";
const SUBJECTS = Object.keys(SUBJECT_LABEL) as Subject[];
/** Ink is cleaned at up to this many pixels across, well above any form's size, then made smaller. */
const CLEANING_EDGE = 1600;

function newCanvas(width: number, height: number, fill?: string) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The browser could not create a canvas. Try a smaller picture.");
  context.imageSmoothingQuality = "high";
  if (fill) {
    context.fillStyle = fill;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  return { canvas, context };
}

/** The picture after quarter turns, for a page that was photographed sideways. */
function turned(image: LoadedImage, turns: number): LoadedImage {
  if (turns === 0) return image;
  const k = Math.min(1, Math.sqrt(MAX_CANVAS_PIXELS / (image.width * image.height)), MAX_CANVAS_EDGE / Math.max(image.width, image.height));
  const [w, h] = [image.width * k, image.height * k];
  const { canvas, context } = turns % 2 === 1 ? newCanvas(h, w) : newCanvas(w, h);
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((turns * Math.PI) / 2);
  context.drawImage(image.source, -w / 2, -h / 2, w, h);
  return { source: canvas, width: canvas.width, height: canvas.height, kind: image.kind, release: () => undefined };
}

/** Copies part of a picture at a new size. It shrinks in halves, so thin pen strokes survive a big reduction in every browser. */
function resample(source: CanvasImageSource, part: Box, width: number, height: number): HTMLCanvasElement {
  let from = source;
  let area = part;
  while (area.w > width * 2 && area.h > height * 2) {
    const step = newCanvas(Math.max(width, area.w / 2), Math.max(height, area.h / 2), "#ffffff");
    step.context.drawImage(from, area.x, area.y, area.w, area.h, 0, 0, step.canvas.width, step.canvas.height);
    from = step.canvas;
    area = { x: 0, y: 0, w: step.canvas.width, h: step.canvas.height };
  }
  const { canvas, context } = newCanvas(width, height, "#ffffff");
  context.drawImage(from, area.x, area.y, area.w, area.h, 0, 0, canvas.width, canvas.height);
  return canvas;
}

const sizeRange = (rule: Pick<FormRule, "minKb" | "maxKb">) => (rule.minKb > 0 ? `${rule.minKb} to ${rule.maxKb} KB` : `up to ${rule.maxKb} KB`);

export function FormPhotoTool() {
  const job = useImageJob();
  const [formId, setFormId] = useState(FORM_PRESETS[0].id);
  const [subject, setSubject] = useState<Subject>("photo");
  const [unit, setUnit] = useState<"px" | "cm">("px");
  const [own, setOwn] = useState({ width: "200", height: "230", dpi: "200", min: "20", max: "50" });
  const [turns, setTurns] = useState(0);
  const [fit, setFit] = useState<"cut" | "whole">("cut");
  const [clean, setClean] = useState(true);
  const [box, setBox] = useState<Box | null>(null);
  const busy = job.phase === "working";

  const preset = FORM_PRESETS.find((form) => form.id === formId);
  const rule = useMemo<FormRule>(() => {
    const stated = preset?.rules[subject];
    if (stated) return stated;
    const dpi = Math.min(1200, Number(own.dpi) || 200);
    const pixels = (text: string) => (unit === "cm" ? cmToPixels(Number(text), dpi) : Math.round(Number(text)));
    return { width: pixels(own.width), height: pixels(own.height), pixelsStated: true, minKb: Number(own.min), maxKb: Number(own.max), dpi };
  }, [preset, subject, own, unit]);
  const problem = limitsProblem(rule);
  const ratio = problem ? 1 : rule.width / rule.height;

  const picture = useMemo(() => (job.source ? turned(job.source, turns) : null), [job.source, turns]);
  const pictureUrl = useMemo(() => (turns === 0 ? job.sourcePreview : picture ? createPreview(picture, false) : null), [job.sourcePreview, picture, turns]);

  useEffect(() => setTurns(0), [job.file]);
  // A new picture, or a turned one, starts with the biggest box of the form's shape. A new shape keeps the box's place.
  useEffect(() => setBox(picture ? largestBox(picture.width, picture.height, ratio) : null), [picture]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (picture) setBox((current) => (current ? refitBox(current, ratio, picture.width, picture.height) : null));
  }, [ratio, picture]);

  const chooseForm = (id: string) => {
    if (id === OWN) {
      // The numbers on screen are the best starting point for a form that is nearly the same.
      setUnit("px");
      setOwn({ width: String(rule.width), height: String(rule.height), dpi: String(rule.dpi), min: String(rule.minKb), max: String(rule.maxKb) });
    } else {
      const next = FORM_PRESETS.find((form) => form.id === id);
      if (next && !next.rules[subject]) setSubject(SUBJECTS.find((item) => next.rules[item]) ?? "photo");
    }
    setFormId(id);
  };

  const run = () => {
    if (!picture || !box || problem) return;
    const { width, height, dpi } = rule;
    void job.run(async ({ onProgress, signal }) => {
      const stop = () => {
        if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
      };
      const part = fit === "whole" ? { x: 0, y: 0, w: picture.width, h: picture.height } : box;
      // Whole pixels, so the picture is not blurred by landing between two of them.
      const k = Math.min(width / part.w, height / part.h);
      const [w, h] = fit === "whole" ? [Math.max(1, Math.round(part.w * k)), Math.max(1, Math.round(part.h * k))] : [width, height];
      let source: CanvasImageSource = picture.source;
      let area = part;
      if (clean && isInkOnPaper(subject)) {
        const shrink = Math.min(1, Math.max(CLEANING_EDGE, width, height) / Math.max(part.w, part.h));
        const sheet = resample(picture.source, part, part.w * shrink, part.h * shrink);
        const context = sheet.getContext("2d")!;
        const pixels = context.getImageData(0, 0, sheet.width, sheet.height);
        whitenPaper(pixels.data, sheet.width, sheet.height);
        context.putImageData(pixels, 0, 0);
        source = sheet;
        area = { x: 0, y: 0, w: sheet.width, h: sheet.height };
      }
      stop();
      onProgress(0.3);
      const { canvas, context } = newCanvas(width, height, "#ffffff");
      context.drawImage(resample(source, area, w, h), Math.round((width - w) / 2), Math.round((height - h) / 2));

      let tries = 0;
      const range = byteRange(rule.minKb, rule.maxKb);
      const result = await fitJpeg(async (quality) => {
        stop();
        onProgress(Math.min(0.95, 0.3 + (tries += 1) * 0.07));
        return setJpegDpi(new Uint8Array(await (await canvasToBlob(canvas, "jpeg", quality)).arrayBuffer()), dpi);
      }, range);
      stop();
      if (!result.fits) {
        throw new Error(`At ${width} × ${height} pixels this picture is ${formatBytes(result.bytes.length)} even at the lowest quality, which is over ${rule.maxKb} KB. Use fewer pixels or a higher limit, if your form allows it.`);
      }
      const notes = [`${width} × ${height} pixels at ${dpi} DPI. The file size is right for a form that takes ${sizeRange(rule)}.`];
      if (result.added > 0) notes.push(`A picture this small does not reach ${rule.minKb} KB by itself, so blank filler was added to the file. The picture is not changed.`);
      if (result.quality < 0.4) notes.push("The quality had to be lowered a lot to fit. Look at it closely before you use it.");
      if (part.w < w * 0.7) notes.push("The part you kept is smaller than the form's size, so it was enlarged and may look soft. A closer photo will be sharper.");
      return { blob: new Blob([result.bytes], { type: "image/jpeg" }), name: FILE_NAME[subject], width, height, format: "jpeg", note: notes.join(" ") };
    });
  };

  const number = (key: keyof typeof own, label: string) => (
    <label>
      {label}
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={own[key]}
        disabled={busy}
        onChange={(event) => {
          if (isNumberDraft(event.target.value)) setOwn({ ...own, [key]: event.target.value });
        }}
      />
    </label>
  );

  return (
    <div className="tool-workbench">
      <section className="tool-input">
        <FileDrop
          file={job.file}
          meta={job.meta}
          onFile={job.selectFile}
          onClear={job.clear}
          accept="image/jpeg,image/png,image/webp,image/avif,image/bmp,image/heic,image/heif"
          hint="A photo from your phone is fine: JPG, PNG, WebP, or HEIC."
          kind="image"
          disabled={busy}
        />

        <div className="settings-card">
          <SettingsHead label="01 · Your form" />
          <Chips
            label="Your form"
            value={formId}
            disabled={busy}
            onChange={chooseForm}
            options={[...FORM_PRESETS.map((form) => ({ value: form.id, label: form.label })), { value: OWN, label: "Another form" }]}
          />
          <Segmented
            label="What is in the picture"
            value={subject}
            wrap
            disabled={busy}
            onChange={setSubject}
            options={SUBJECTS.filter((item) => !preset || preset.rules[item]).map((item) => ({ value: item, label: SUBJECT_LABEL[item] }))}
          />
          {preset && Object.values(preset.missing ?? {}).map((text) => <p key={text} className="settings-note">{text}</p>)}

          {!preset && (
            <>
              <Segmented
                label="Size in"
                value={unit}
                disabled={busy}
                onChange={(next) => {
                  setUnit(next);
                  const dpi = Number(own.dpi) || 200;
                  const convert = (text: string) => (next === "cm" ? String(Math.round((Number(text) / dpi) * 254) / 100) : String(cmToPixels(Number(text), dpi)));
                  if (next !== unit) setOwn({ ...own, width: convert(own.width), height: convert(own.height) });
                }}
                options={[{ value: "px", label: "Pixels" }, { value: "cm", label: "Centimetres" }]}
              />
              <div className="inline-fields">
                {number("width", "Width")}
                {number("height", "Height")}
                {number("dpi", "DPI")}
              </div>
              <div className="inline-fields">
                {number("min", "Smallest KB")}
                {number("max", "Largest KB")}
              </div>
            </>
          )}

          {problem ? (
            <FieldError>{problem}</FieldError>
          ) : (
            <p className="settings-note">
              <strong>
                {rule.width} × {rule.height} pixels, {sizeRange(rule)}, JPG.
              </strong>{" "}
              {preset && !rule.pixelsStated && "The notice does not give pixels, so that size is our suggestion. "}
              {rule.tip}
            </p>
          )}
          {preset && (
            <p className="settings-footnote">
              From the {preset.source}, read on {CHECKED}. If your form says something else, follow your form.
            </p>
          )}

          {job.file && picture && box && pictureUrl && (
            <>
              <SettingsHead label="02 · Your picture" hint={fit === "cut" ? `${Math.round(box.w)} × ${Math.round(box.h)} px kept` : "All of it kept"} />
              {fit === "cut" ? (
                <PictureStage
                  mode="crop"
                  src={pictureUrl}
                  picture={picture}
                  alt="Your picture with the part that will be kept"
                  box={box}
                  ratio={ratio}
                  disabled={busy}
                  onBoxChange={(next) => setBox(clampBox(next, picture.width, picture.height, 1))}
                />
              ) : (
                <div className="stage" style={{ aspectRatio: `${picture.width} / ${picture.height}` }}>
                  <img src={pictureUrl} alt="Your whole picture" />
                </div>
              )}
              <Segmented
                label="How it fits the shape"
                value={fit}
                disabled={busy}
                onChange={setFit}
                options={[{ value: "cut", label: "Cut to shape" }, { value: "whole", label: "Keep all, add white" }]}
              />
              <button className="button button-ghost button-small" type="button" disabled={busy} onClick={() => setTurns((turns + 1) % 4)}>
                <RotateCw size={15} /> Turn the picture
              </button>
              {isInkOnPaper(subject) && (
                <label className="check-row">
                  <input type="checkbox" checked={clean} disabled={busy} onChange={(event) => setClean(event.target.checked)} /> Make the paper white and the ink darker
                </label>
              )}
            </>
          )}
          <RunButton working={busy} idleLabel={`Make my ${SUBJECT_LABEL[subject].toLowerCase()}`} workingLabel="Working…" disabled={!job.file || !picture || Boolean(problem)} onClick={run} />
        </div>
      </section>

      <ImageJobPanel job={job} idleHint="Choose your form and a picture. You get a JPG with the right pixels and a file size between the two limits." largerHint="That is fine: it is inside the limits of your form." />
    </div>
  );
}
