import { useEffect, useMemo, useState, type ReactNode } from "react";
import { FileDrop } from "../../components/FileDrop";
import { JobPanel } from "../../components/JobPanel";
import { MultiFileList, moveItem } from "../../components/MultiFileList";
import { PictureStage } from "../../components/PictureStage";
import { Chips, FieldError, RangeField, RunButton, Segmented, SettingsHead } from "../../components/Controls";
import { useMediaJob, type MediaJob } from "../../hooks/useMediaJob";
import { clampBox, largestBox, type Box } from "../../lib/crop";

/**
 * One frame for the later tools: a file (or a list), a few settings, one button, the result. A tool is then only
 * its settings and what it does with them, so every page behaves the same way.
 */
export type Value = string | number | boolean;
export type Values = Record<string, Value>;

interface BaseField {
  key: string;
  label: string;
  /** Shown only when this returns true. */
  when?: (values: Values) => boolean;
  note?: string;
}

export type Field = BaseField &
  (
    | { type: "chips" | "segmented"; value: string | number; options: { value: string | number; label: string }[] }
    | { type: "range"; value: number; min: number; max: number; step?: number; unit?: string }
    | { type: "check"; value: boolean }
    | { type: "text"; value: string; rows?: number; placeholder?: string }
    | { type: "color"; value: string }
    | { type: "number"; value: number; min?: number; step?: number }
  );

export interface Size {
  width: number;
  height: number;
}

export interface RunContext {
  job: MediaJob;
  file: File;
  files: File[];
  values: Values;
  /** The picture or video size, when the browser could read it. */
  size: Size | null;
  duration: number;
  /** The crop box, for tools with `crop`. */
  box: Box | null;
}

export interface Spec {
  accept: string;
  hint: string;
  dropKind: "video" | "image" | "audio" | "file";
  idle: string;
  button: string;
  fields?: Field[];
  /** Several files, in an order the visitor can change. */
  many?: { min: number; max: number; add: string };
  /** A box dragged over the picture or the video's first frame. */
  crop?: boolean;
  /** What the box is for, when it is not the part to keep. */
  cropLabel?: string;
  /** Where the box starts, when not over the whole picture. */
  startBox?: (size: Size) => Box;
  /** Holds the box to a shape that depends on the settings. */
  cropRatio?: (values: Values) => number;
  footnote?: string;
  /** The tool draws with the browser and never loads the encoder. */
  noEncoder?: boolean;
  /** Why the button is off, or null. */
  blocked?: (context: Omit<RunContext, "job" | "file">) => string | null;
  /** Extra content above the settings, such as a preview. */
  preview?: (context: Omit<RunContext, "job">) => ReactNode;
  run: (context: RunContext) => void;
}

/** Reads a picture's size, or grabs the first frame of a video, so a crop box can be drawn over it. */
function useSource(file: File | null, job: MediaJob, wantsFrame: boolean): { url: string | null; size: Size | null } {
  const [state, setState] = useState<{ url: string | null; size: Size | null }>({ url: null, size: null });
  const isImage = Boolean(file && (file.type.startsWith("image/") || /\.(gif|png|apng|jpe?g|webp|avif|bmp|svg)$/i.test(file.name)));
  const previewUrl = job.previewUrl;
  useEffect(() => {
    setState({ url: null, size: null });
    if (!file || !previewUrl) return;
    let cancelled = false;
    if (isImage) {
      const image = new window.Image();
      image.onload = () => {
        if (!cancelled) setState({ url: previewUrl, size: { width: image.naturalWidth, height: image.naturalHeight } });
      };
      image.src = previewUrl;
    } else if (wantsFrame && file.type.startsWith("video/")) {
      const video = document.createElement("video");
      video.muted = true;
      video.preload = "auto";
      video.onloadeddata = () => {
        if (cancelled || !video.videoWidth) return;
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d")?.drawImage(video, 0, 0);
        setState({ url: canvas.toDataURL("image/jpeg", 0.85), size: { width: video.videoWidth, height: video.videoHeight } });
        video.removeAttribute("src");
        video.load();
      };
      video.src = previewUrl;
    }
    return () => {
      cancelled = true;
    };
  }, [file, previewUrl, isImage, wantsFrame]);
  return state;
}

export function SpecTool({ spec }: { spec: Spec }) {
  const job = useMediaJob();
  const [list, setList] = useState<File[]>([]);
  const [values, setValues] = useState<Values>(() => Object.fromEntries((spec.fields ?? []).map((field) => [field.key, field.value])));
  const [box, setBox] = useState<Box | null>(null);
  const working = job.phase === "working";
  const file = job.file;
  const source = useSource(file, job, Boolean(spec.crop));
  const size = source.size ?? (job.meta && job.meta.width > 0 ? { width: job.meta.width, height: job.meta.height } : null);
  const duration = job.meta?.duration ?? 0;
  const files = useMemo(() => (spec.many ? list : file ? [file] : []), [spec.many, list, file]);
  const ratio = spec.cropRatio?.(values) ?? null;

  useEffect(() => {
    setBox(source.size ? (spec.startBox?.(source.size) ?? largestBox(source.size.width, source.size.height, ratio)) : null);
  }, [source.size, spec, ratio]);

  const choose = (next: File[]) => {
    const chosen = next.slice(0, spec.many?.max ?? 1);
    setList(chosen);
    if (chosen[0]) void job.selectFile(chosen[0]);
  };
  const change = (next: File[]) => {
    setList(next);
    if (next.length === 0) job.clear();
    else if (next[0] !== file) void job.selectFile(next[0]);
  };

  const context = { files, values, size, duration, box };
  const blocked =
    spec.many && files.length < spec.many.min ? `Add at least ${spec.many.min} files.` : (spec.blocked?.(context) ?? null);

  const set = (key: string, value: Value) => setValues((current) => ({ ...current, [key]: value }));
  let step = 0;
  const head = (label: string, hint?: ReactNode) => {
    step += 1;
    return <SettingsHead label={`${String(step).padStart(2, "0")} · ${label}`} hint={hint} />;
  };

  return (
    <div className="tool-workbench">
      <section className="tool-input">
        {spec.many && list.length > 0 ? (
          <MultiFileList
            items={list.map((item) => ({ file: item }))}
            onAdd={(more) => change([...list, ...more].slice(0, spec.many!.max))}
            onRemove={(index) => change(list.filter((_, i) => i !== index))}
            onMove={(index, direction) => change(moveItem(list, index, direction))}
            accept={spec.accept}
            max={spec.many.max}
            disabled={working}
            addLabel={spec.many.add}
          />
        ) : (
          <FileDrop
            file={file}
            meta={job.meta}
            onFile={(next) => choose([next])}
            onFiles={spec.many ? choose : undefined}
            onClear={job.clear}
            accept={spec.accept}
            hint={spec.hint}
            kind={spec.dropKind}
            disabled={working}
          />
        )}
        {file && (
          <div className="settings-card">
            {spec.preview?.({ ...context, file })}
            {spec.crop && box && source.url && source.size && (
              <>
                {head(spec.cropLabel ?? "Area to keep", `${Math.round(box.w)}×${Math.round(box.h)} px`)}
                <PictureStage
                  mode="crop"
                  src={source.url}
                  picture={source.size}
                  alt="Your file with the crop area on it"
                  box={box}
                  ratio={ratio}
                  disabled={working}
                  onBoxChange={(next) => setBox(clampBox(next, source.size!.width, source.size!.height, 8))}
                />
              </>
            )}
            {(spec.fields ?? []).map((field) => {
              if (field.when && !field.when(values)) return null;
              const value = values[field.key];
              const note = field.note ? <p className="settings-note">{field.note}</p> : null;
              if (field.type === "check")
                return (
                  <div key={field.key}>
                    <label className="check-row">
                      <input type="checkbox" checked={Boolean(value)} disabled={working} onChange={(event) => set(field.key, event.target.checked)} /> {field.label}
                    </label>
                    {note}
                  </div>
                );
              return (
                <div key={field.key}>
                  {head(field.label)}
                  {field.type === "chips" && <Chips label={field.label} value={value as string | number} options={field.options} disabled={working} onChange={(next) => set(field.key, next)} />}
                  {field.type === "segmented" && <Segmented label={field.label} value={value as string | number} options={field.options} wrap disabled={working} onChange={(next) => set(field.key, next)} />}
                  {field.type === "range" && (
                    <RangeField label={field.label} value={Number(value)} min={field.min} max={field.max} step={field.step} display={`${value}${field.unit ?? ""}`} disabled={working} onChange={(next) => set(field.key, next)} />
                  )}
                  {field.type === "text" && (
                    <div className="field-row">
                      <textarea aria-label={field.label} rows={field.rows ?? 2} placeholder={field.placeholder} value={String(value)} disabled={working} onChange={(event) => set(field.key, event.target.value)} />
                    </div>
                  )}
                  {field.type === "number" && (
                    <div className="field-row">
                      <input type="number" inputMode="decimal" aria-label={field.label} min={field.min} step={field.step} value={String(value)} disabled={working} onChange={(event) => set(field.key, event.target.value === "" ? "" : Number(event.target.value))} />
                    </div>
                  )}
                  {field.type === "color" && <input type="color" aria-label={field.label} value={String(value)} disabled={working} onChange={(event) => set(field.key, event.target.value)} />}
                  {note}
                </div>
              );
            })}
            {blocked && <FieldError>{blocked}</FieldError>}
            <RunButton working={working} idleLabel={spec.button} workingLabel="Working…" disabled={Boolean(blocked)} onClick={() => spec.run({ ...context, job, file })} />
            {spec.footnote && <p className="settings-footnote">{spec.footnote}</p>}
          </div>
        )}
      </section>
      <JobPanel job={job} idleHint={spec.idle} noEncoder={spec.noEncoder} />
    </div>
  );
}
