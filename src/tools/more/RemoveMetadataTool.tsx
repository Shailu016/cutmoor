import { useEffect, useState } from "react";
import { MapPin, ShieldCheck } from "lucide-react";
import { FileDrop } from "../../components/FileDrop";
import { ImageJobPanel } from "../../components/ImageJobPanel";
import { RunButton, SettingsHead } from "../../components/Controls";
import { useImageJob } from "../../hooks/useImageJob";
import { baseName } from "../../lib/format";
import { inspectMetadata, metadataRemovalError, sniffKind, stripMetadata, type Inspection } from "../../lib/exif";
import { formatExtension, renderImage, type ImageFormat } from "../../lib/image";

const MIME_FORMAT: Record<string, ImageFormat> = { jpeg: "jpeg", png: "png", webp: "webp" };

/** The last privacy gate for both in-place cleaning and canvas redraws. */
export function assertCleanImage(bytes: Uint8Array): void {
  const problem = metadataRemovalError(bytes);
  if (problem) throw new Error(`The output failed its metadata privacy check and was not returned: ${problem}`);
}

export function RemoveMetadataTool() {
  const job = useImageJob();
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [readFailed, setReadFailed] = useState(false);
  const busy = job.phase === "working";
  const file = job.file;

  // Look inside the file as soon as it is chosen, so the visitor sees common hidden data before it is removed.
  useEffect(() => {
    let cancelled = false;
    setInspection(null);
    setReadFailed(false);
    if (!file) return;
    void file
      .arrayBuffer()
      .then((buffer) => {
        if (!cancelled) setInspection(inspectMetadata(new Uint8Array(buffer)));
      })
      .catch(() => {
        if (!cancelled) setReadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [file]);

  const run = () => {
    if (!file || !job.meta) return;
    const meta = job.meta;
    job.run(async ({ loaded, onProgress, signal }) => {
      onProgress(0.2);
      const original = new Uint8Array(await file.arrayBuffer());
      if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
      const cleaned = stripMetadata(original);
      onProgress(0.7);
      if (cleaned) {
        assertCleanImage(cleaned);
        const kind = sniffKind(original);
        const format = MIME_FORMAT[kind] ?? "jpeg";
        const mime = format === "jpeg" ? "image/jpeg" : `image/${format}`;
        onProgress(1);
        return {
          blob: new Blob([cleaned.buffer.slice(cleaned.byteOffset, cleaned.byteOffset + cleaned.byteLength) as ArrayBuffer], { type: mime }),
          name: `${baseName(file.name)}-clean.${formatExtension(format)}`,
          width: meta.width,
          height: meta.height,
          format,
          note: "The compressed picture data was preserved. Common metadata, private application chunks and identifying ICC colour profiles were removed. A JPEG keeps only its display orientation. Colours may look different without the source profile.",
        };
      }
      // Damaged JPEG/PNG/WebP and formats such as GIF, HEIC, AVIF, BMP and SVG are redrawn instead of returned half-cleaned.
      const format: ImageFormat = meta.hasAlpha ? "png" : "jpeg";
      const blob = await renderImage(loaded, { width: meta.width, height: meta.height, fit: "stretch", format, quality: 0.95, background: format === "jpeg" ? "#ffffff" : null });
      // Chrome writes its own standard colour profile into every picture it saves, so the new file is cleaned like any other.
      const encoded = new Uint8Array(await blob.arrayBuffer());
      const redrawn = stripMetadata(encoded) ?? encoded;
      assertCleanImage(redrawn);
      onProgress(1);
      return {
        blob: new Blob([redrawn.slice().buffer], { type: blob.type }),
        name: `${baseName(file.name)}-clean.${formatExtension(format)}`,
        width: meta.width,
        height: meta.height,
        format,
        note: `This file could not be cleaned safely in place, so the picture was redrawn as a ${format === "png" ? "PNG" : "JPG"}. Source-file metadata and colour profiles were not copied, and the picture was re-encoded once. Colours may look different.`,
      };
    });
  };

  const hasGps = inspection?.findings.some((finding) => finding.label.startsWith("GPS")) ?? false;

  return (
    <div className="tool-workbench">
      <section className="tool-input">
        <FileDrop
          file={job.file}
          meta={job.meta}
          onFile={job.selectFile}
          onClear={job.clear}
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,image/svg+xml,image/heic,image/heif"
          hint="A photo from a phone or camera. See common hidden data in it, then remove it."
          kind="image"
          disabled={busy}
        />

        {job.file && job.meta && (
          <div className="settings-card">
            <SettingsHead label="01 · What is hidden in this file" />
            {readFailed && <p className="settings-note">The preview could not be read. Cleaning still checks the output before returning it.</p>}
            {!inspection && !readFailed && <p className="settings-note">Looking inside the file…</p>}
            {inspection && inspection.findings.length === 0 && (
              <p className="settings-note">
                <ShieldCheck size={14} /> {inspection.kind === "other" ? "This file type is not checked in detail. Cleaning redraws the picture without copying source-file metadata." : "No listed metadata was found in the parts of this file checked here."}
              </p>
            )}
            {inspection && inspection.findings.length > 0 && (
              <>
                {hasGps && (
                  <p className="field-error" role="status">
                    <MapPin size={14} /> This photo records where it was taken. Anyone who gets the file can read the location.
                  </p>
                )}
                <ul className="found-list" aria-label="Hidden data found in the file">
                  {inspection.findings.map((finding, index) => (
                    <li key={`${finding.label}-${index}`} data-risk={finding.risk}>
                      <span>{finding.label}</span>
                      <span>{finding.value}</span>
                    </li>
                  ))}
                </ul>
                <p className="settings-note">These values are shown only here, on your device.</p>
              </>
            )}
            <SettingsHead label="02 · Clean" />
            <p className="settings-note">
              Well-formed JPG, PNG, and WebP files are cleaned <strong>without re-encoding</strong>, preserving their compressed picture data.
              Common metadata, private WebP chunks and identifying ICC colour profiles are removed. A JPEG keeps only its display orientation.
              Colours may look different without the source profile. Damaged containers are redrawn instead.
            </p>
            {inspection?.kind === "other" && (
              <p className="settings-note">This type is saved as a new JPG or PNG. An animated GIF becomes one still picture, and an SVG becomes pixels.</p>
            )}
            <p className="settings-note">This checks common metadata; it does not claim to find every possible kind of hidden data.</p>
            <RunButton working={busy} idleLabel="Remove hidden data" workingLabel="Cleaning…" onClick={run} />
            <p className="settings-footnote">The clean copy is a new file; your original is not changed.</p>
          </div>
        )}
      </section>

      <ImageJobPanel job={job} idleHint="Choose a photo. Cutmoor shows common hidden data, such as the place and the phone, then removes it on your device." />
    </div>
  );
}
