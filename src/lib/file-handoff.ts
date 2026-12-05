/**
 * Carries a file chosen on the home page into the tool page the visitor picks next. The file stays in this tab's memory
 * (it is never stored or sent), and only the page it was meant for can take it, once.
 */
import { canonicalPath } from "./paths";

let pending: { file: File; path: string } | null = null;

export function offerFile(file: File, slug: string): void {
  pending = { file, path: canonicalPath(`/tools/${slug}`) };
}

export function takeFile(pathname: string): File | null {
  if (!pending || pending.path !== canonicalPath(pathname)) return null;
  const { file } = pending;
  pending = null;
  return file;
}

export type DroppedKind = "video" | "image" | "heic" | "gif" | "audio" | "subtitle";

export function fileKind(file: { name: string; type: string }): DroppedKind | null {
  const ext = file.name.slice(file.name.lastIndexOf(".") + 1).toLowerCase();
  if (ext === "srt" || ext === "vtt") return "subtitle";
  if (ext === "heic" || ext === "heif") return "heic";
  if (ext === "gif" || file.type === "image/gif") return "gif";
  if (file.type.startsWith("image/") || /^(jpe?g|png|webp|avif|bmp|svg)$/.test(ext)) return "image";
  if (file.type.startsWith("audio/") || /^(mp3|wav|m4a|aac|ogg|oga|flac|opus|wma)$/.test(ext)) return "audio";
  if (file.type.startsWith("video/") || /^(mp4|mov|webm|mkv|avi|m4v)$/.test(ext)) return "video";
  return null;
}

/**
 * The tools offered for each kind of file, most common job first. Every one starts with the shared file box, which is
 * what picks the file up. Pages that reload for their own security rules (captions, recorders) cannot be listed here.
 */
export const TOOLS_FOR_KIND: Record<DroppedKind, { label: string; slugs: string[] }> = {
  video: { label: "Video", slugs: ["compress", "trim", "resize", "convert", "mute-video", "audio", "rotate-video", "video-speed", "merge-videos", "watermark-video", "add-text-to-video", "frame"] },
  image: { label: "Image", slugs: ["compress-image", "resize-image", "crop-image", "convert-image", "blur-image", "remove-photo-metadata", "watermark-image", "rotate-image", "image-to-pdf", "add-text-to-photo", "meme-maker", "round-corners"] },
  heic: { label: "HEIC photo", slugs: ["heic-to-jpg", "compress-image", "resize-image", "crop-image", "remove-photo-metadata", "image-to-pdf"] },
  gif: { label: "GIF", slugs: ["compress-gif", "gif-to-mp4", "resize-gif", "crop-gif", "gif-speed", "reverse-gif", "rotate-gif", "gif-text"] },
  audio: { label: "Audio", slugs: ["audio-cutter", "audio-converter", "compress-audio", "change-volume", "remove-silence", "audio-speed", "change-pitch", "reverse-audio"] },
  subtitle: { label: "Subtitle file", slugs: ["captions"] },
};
