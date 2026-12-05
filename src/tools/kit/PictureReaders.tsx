import { useEffect, useRef, useState, type MouseEvent } from "react";
import { FileDrop } from "../../components/FileDrop";
import { FieldError, SettingsHead } from "../../components/Controls";
import { baseName, formatBytes } from "../../lib/format";
import { loadImage } from "../../lib/image";
import { canvasScale, colourCodes, mainColours } from "../../lib/image-more-args";

/** The two picture tools that show an answer on the page instead of making a new file. */

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="button button-ghost button-small"
      aria-label={`Copy ${label}`}
      onClick={() =>
        void navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        })
      }
    >
      {copied ? "Copied" : `Copy ${label}`}
    </button>
  );
}

type Rgb = [number, number, number];

export function ColorPickerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<Rgb | null>(null);
  const [palette, setPalette] = useState<Rgb[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setError(null);
    setPicked(null);
    setPalette([]);
    if (!file) return;
    let cancelled = false;
    loadImage(file).then(
      (image) => {
        const target = canvas.current;
        const ctx = target?.getContext("2d", { willReadFrequently: true });
        if (!cancelled && target && ctx) {
          const scale = canvasScale(image.width, image.height, 1600);
          target.width = Math.round(image.width * scale);
          target.height = Math.round(image.height * scale);
          ctx.drawImage(image.source, 0, 0, target.width, target.height);
          const colours = mainColours(ctx.getImageData(0, 0, target.width, target.height).data, 6);
          setPalette(colours);
          setPicked(colours[0] ?? null);
        }
        image.release();
      },
      (reason: Error) => {
        if (!cancelled) setError(reason.message);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [file]);

  const pick = (event: MouseEvent<HTMLCanvasElement>) => {
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const x = Math.min(target.width - 1, Math.max(0, Math.floor(((event.clientX - rect.left) / rect.width) * target.width)));
    const y = Math.min(target.height - 1, Math.max(0, Math.floor(((event.clientY - rect.top) / rect.height) * target.height)));
    const data = target.getContext("2d")?.getImageData(x, y, 1, 1).data;
    if (data) setPicked([data[0], data[1], data[2]]);
  };

  const codes = picked ? colourCodes(...picked) : null;
  return (
    <div className="tool-workbench">
      <section className="tool-input">
        <FileDrop file={file} meta={null} onFile={setFile} onClear={() => setFile(null)} accept="image/*,.heic,.heif" hint="JPG, PNG, WebP, or HEIC." kind="image" />
        {error && <FieldError>{error}</FieldError>}
        {file && !error && <canvas ref={canvas} onClick={pick} role="img" aria-label="Your picture. Click a point to read its colour." style={{ width: "100%", cursor: "crosshair" }} />}
      </section>
      <div className="settings-card" aria-live="polite">
        <SettingsHead label="Colour" hint={file ? "Click the picture" : undefined} />
        {codes ? (
          <>
            <div data-swatch={codes.hex} style={{ height: 72, background: codes.hex, border: "1px solid var(--line)" }} />
            {Object.values(codes).map((code, index) => (
              <p key={code} className="settings-note">
                <strong>{code}</strong> <CopyButton value={code} label={["HEX", "RGB", "HSL"][index]} />
              </p>
            ))}
          </>
        ) : (
          <p className="settings-note">Choose a picture to read its colours.</p>
        )}
        {palette.length > 0 && (
          <>
            <SettingsHead label="Main colours" />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {palette.map((rgb) => {
                const code = colourCodes(...rgb).hex;
                return <button key={code} type="button" aria-label={`Show ${code}`} onClick={() => setPicked(rgb)} style={{ width: 40, height: 40, background: code, border: "1px solid var(--line-strong)", cursor: "pointer" }} />;
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** A longer text would freeze the page when shown. */
const BASE64_LIMIT = 5 * 1024 * 1024;

export function ImageBase64Tool() {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setUrl("");
    setError(null);
    if (!file) return;
    if (file.size > BASE64_LIMIT) {
      setError(`This picture is ${formatBytes(file.size)}. Choose one under 5 MB, or compress it first.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setUrl(String(reader.result));
    reader.onerror = () => setError("The file could not be read.");
    reader.readAsDataURL(file);
    return () => reader.abort();
  }, [file]);

  const forms: [string, string][] = url
    ? [
        ["Data URL", url],
        ["HTML", `<img src="${url}" alt="">`],
        ["CSS", `background-image: url("${url}");`],
      ]
    : [];

  return (
    <div className="tool-workbench">
      <section className="tool-input">
        <FileDrop file={file} meta={null} onFile={setFile} onClear={() => setFile(null)} accept="image/*" hint="PNG, JPG, GIF, WebP, or SVG, up to 5 MB." kind="image" />
        {error && <FieldError>{error}</FieldError>}
        {url && <img src={url} alt="Your picture" style={{ maxWidth: "100%", maxHeight: 280 }} />}
      </section>
      <div className="settings-card">
        {forms.length === 0 && <p className="settings-note">Choose a picture to get its Base64 text.</p>}
        {forms.map(([label, value]) => (
          <div key={label}>
            <SettingsHead label={label} hint={`${value.length.toLocaleString("en")} characters`} />
            <div className="field-row">
              <textarea readOnly rows={3} aria-label={label} value={value} />
            </div>
            <CopyButton value={value} label={label} />
          </div>
        ))}
        {url && (
          <a className="button button-primary button-block" download={`${baseName(file!.name)}-base64.txt`} href={`data:text/plain;charset=utf-8,${encodeURIComponent(url)}`}>
            Download as text
          </a>
        )}
      </div>
    </div>
  );
}
