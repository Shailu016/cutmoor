import type { ImageFormat, SourceKind } from "./image";

export interface ConversionSourcePreset {
  source: Exclude<SourceKind, "unknown">;
  accept: string;
  hint: string;
}

export interface ImageConversionPreset extends ConversionSourcePreset {
  /** Canonical query token, such as "jpg" rather than the alias "jpeg". */
  from: string;
  /** Canonical query token, such as "jpg" rather than the alias "jpeg". */
  to: string;
  output: ImageFormat;
}

export const ANY_IMAGE = "image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,image/svg+xml,image/heic,image/heif";

const JPG_SOURCE: ConversionSourcePreset = {
  source: "jpeg",
  accept: "image/jpeg,.jpg,.jpeg",
  hint: "A .jpg or .jpeg file.",
};

/** Maps reject prototype-chain names such as __proto__ and constructor. */
const CONVERSION_SOURCES = new Map<string, ConversionSourcePreset>([
  ["jpg", JPG_SOURCE],
  ["jpeg", JPG_SOURCE],
  ["png", { source: "png", accept: "image/png,.png", hint: "A .png file. PNG keeps transparency; JPG fills it with your chosen colour." }],
  ["webp", { source: "webp", accept: "image/webp,.webp", hint: "A .webp file. JPG opens everywhere; PNG keeps transparency." }],
  ["avif", { source: "avif", accept: "image/avif,.avif", hint: "An .avif file. Needs a browser that can show AVIF." }],
  ["gif", { source: "gif", accept: "image/gif,.gif", hint: "A .gif file. Only the first frame is converted." }],
  ["bmp", { source: "bmp", accept: "image/bmp,.bmp", hint: "A .bmp file." }],
  ["svg", { source: "svg", accept: "image/svg+xml,.svg", hint: "An .svg file. It is drawn at its own size; PNG keeps transparency." }],
  ["heic", { source: "heic", accept: "image/heic,.heic", hint: "A HEIC photo. Decoded locally; the photo is never uploaded." }],
  ["heif", { source: "heic", accept: "image/heif,.heif", hint: "A HEIF photo. Decoded locally; the photo is never uploaded." }],
]);

const CONVERSION_OUTPUTS = new Map<string, ImageFormat>([
  ["jpg", "jpeg"],
  ["jpeg", "jpeg"],
  ["png", "png"],
  ["webp", "webp"],
]);

function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

function canonicalSourceToken(value: string): string {
  return value === "jpeg" ? "jpg" : value;
}

function canonicalOutputToken(value: string): string {
  return value === "jpeg" ? "jpg" : value;
}

/** Validate a source/output pair against the same whitelist used by the converter and search. */
export function getImageConversionPreset(fromValue: string, toValue: string): ImageConversionPreset | null {
  const from = canonicalSourceToken(normalizeToken(fromValue));
  const to = canonicalOutputToken(normalizeToken(toValue));
  const source = CONVERSION_SOURCES.get(from);
  const output = CONVERSION_OUTPUTS.get(to);
  return source && output ? { ...source, from, to, output } : null;
}

/** A partial or unknown preset is ignored, leaving the full converter available. */
export function parseImageConversionPreset(search: string): ImageConversionPreset | null {
  const params = new URLSearchParams(search);
  const from = params.get("from");
  const to = params.get("to");
  return from && to ? getImageConversionPreset(from, to) : null;
}

/** Parse the first valid "x to y" conversion in natural-language search text. */
export function parseImageConversionQuery(query: string): ImageConversionPreset | null {
  for (const conversion of query.toLowerCase().matchAll(/\b([a-z0-9]+)\s*(?:(?:to|2|->)\s*|into\s+)(?:(?:a|an|the)\s+)?([a-z0-9]+)\b/g)) {
    const preset = getImageConversionPreset(conversion[1], conversion[2]);
    if (preset) return preset;
  }
  return null;
}

/** Conversions with a page of their own. The converter's address with a preset would compete with it in search. */
const OWN_PAGES: Record<string, string> = { "avif>jpg": "/tools/avif-to-jpg/" };

export function imageConversionHref(preset: ImageConversionPreset): string {
  const own = OWN_PAGES[`${preset.from}>${preset.to}`];
  if (own) return own;
  return `/tools/convert-image/?from=${encodeURIComponent(preset.from)}&to=${encodeURIComponent(preset.to)}`;
}

export function imageConversionSearchHref(query: string): string | null {
  const preset = parseImageConversionQuery(query);
  return preset ? imageConversionHref(preset) : null;
}

const POPULAR_CONVERSIONS = [
  { from: "webp", to: "jpg", label: "WebP to JPG" },
  { from: "png", to: "jpg", label: "PNG to JPG" },
  { from: "jpg", to: "png", label: "JPG to PNG" },
  { from: "svg", to: "png", label: "SVG to PNG" },
  { from: "avif", to: "jpg", label: "AVIF to JPG" },
] as const;

/** Canonical hub links generated from the shared whitelist, for navigation and search tests. */
export const POPULAR_IMAGE_CONVERSIONS = POPULAR_CONVERSIONS.map(({ from, to, label }) => {
  const preset = getImageConversionPreset(from, to);
  if (!preset) throw new Error(`Invalid popular image conversion: ${from} to ${to}`);
  return { label, href: imageConversionHref(preset) };
});
