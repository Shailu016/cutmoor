import { lazy, Suspense, useEffect, useState, type ComponentType } from "react";

/**
 * The editing tools added after the first set. Each loads only on its own page, so none of them adds to a
 * visitor's first download. `loaders` is the one list of which page shows which component.
 */
const loaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  "mute-video": () => import("./MuteTool").then((m) => ({ default: m.MuteTool })),
  "rotate-video": () => import("./RotateVideoTool").then((m) => ({ default: m.RotateVideoTool })),
  "video-speed": () => import("./SpeedTool").then((m) => ({ default: m.SpeedTool })),
  "reverse-video": () => import("./ReverseTool").then((m) => ({ default: m.ReverseTool })),
  "loop-video": () => import("./LoopTool").then((m) => ({ default: m.LoopTool })),
  "gif-to-mp4": () => import("./GifToMp4Tool").then((m) => ({ default: m.GifToMp4Tool })),
  "compress-gif": () => import("./GifTool").then((m) => ({ default: () => <m.GifTool mode="compress" /> })),
  "resize-gif": () => import("./GifTool").then((m) => ({ default: () => <m.GifTool mode="resize" /> })),
  "merge-videos": () => import("./MergeTool").then((m) => ({ default: m.MergeTool })),
  "watermark-video": () => import("./WatermarkVideoTool").then((m) => ({ default: m.WatermarkVideoTool })),
  "add-audio-to-video": () => import("./AddAudioTool").then((m) => ({ default: m.AddAudioTool })),
  "slideshow-maker": () => import("./SlideshowTool").then((m) => ({ default: m.SlideshowTool })),
  "crop-image": () => import("./CropImageTool").then((m) => ({ default: m.CropImageTool })),
  "rotate-image": () => import("./RotateImageTool").then((m) => ({ default: m.RotateImageTool })),
  "remove-photo-metadata": () => import("./RemoveMetadataTool").then((m) => ({ default: m.RemoveMetadataTool })),
  "blur-image": () => import("./BlurImageTool").then((m) => ({ default: m.BlurImageTool })),
  "watermark-image": () => import("./WatermarkImageTool").then((m) => ({ default: m.WatermarkImageTool })),
  "audio-cutter": () => import("../audio/AudioTools").then((m) => ({ default: m.AudioCutterTool })),
  "audio-converter": () => import("../audio/AudioTools").then((m) => ({ default: m.AudioConverterTool })),
  "compress-audio": () => import("../audio/AudioTools").then((m) => ({ default: m.CompressAudioTool })),
  "change-volume": () => import("../audio/AudioTools").then((m) => ({ default: m.VolumeTool })),
  "audio-speed": () => import("../audio/AudioTools").then((m) => ({ default: m.AudioSpeedTool })),
  "change-pitch": () => import("../audio/AudioTools").then((m) => ({ default: m.PitchTool })),
  "reverse-audio": () => import("../audio/AudioTools").then((m) => ({ default: m.ReverseAudioTool })),
  "join-audio": () => import("../audio/AudioTools").then((m) => ({ default: m.JoinAudioTool })),
  "remove-silence": () => import("../audio/AudioTools").then((m) => ({ default: m.RemoveSilenceTool })),
  "crop-video": () => import("../kit/VideoTools").then((m) => ({ default: m.CropVideoTool })),
  "add-text-to-video": () => import("../kit/VideoTools").then((m) => ({ default: m.VideoTextTool })),
  "video-volume": () => import("../kit/VideoTools").then((m) => ({ default: m.VideoVolumeTool })),
  "video-filters": () => import("../kit/VideoTools").then((m) => ({ default: m.VideoFiltersTool })),
  "fade-video": () => import("../kit/VideoTools").then((m) => ({ default: m.FadeVideoTool })),
  "change-fps": () => import("../kit/VideoTools").then((m) => ({ default: m.FrameRateTool })),
  "video-to-frames": () => import("../kit/VideoTools").then((m) => ({ default: m.VideoFramesTool })),
  "side-by-side-video": () => import("../kit/VideoTools").then((m) => ({ default: m.SideBySideTool })),
  "picture-in-picture": () => import("../kit/VideoTools").then((m) => ({ default: m.PipTool })),
  "blur-video": () => import("../kit/VideoTools").then((m) => ({ default: m.HideInVideoTool })),
  "freeze-frame": () => import("../kit/VideoTools").then((m) => ({ default: m.FreezeFrameTool })),
  "image-to-pdf": () => import("../kit/ImageTools").then((m) => ({ default: m.ImageToPdfTool })),
  "collage-maker": () => import("../kit/ImageTools").then((m) => ({ default: m.CollageTool })),
  "combine-images": () => import("../kit/ImageTools").then((m) => ({ default: m.CombineImagesTool })),
  "meme-maker": () => import("../kit/ImageTools").then((m) => ({ default: m.MemeTool })),
  "add-text-to-photo": () => import("../kit/ImageTools").then((m) => ({ default: m.PhotoTextTool })),
  "round-corners": () => import("../kit/ImageTools").then((m) => ({ default: m.RoundCornersTool })),
  "image-filters": () => import("../kit/ImageTools").then((m) => ({ default: m.ImageFiltersTool })),
  "favicon-generator": () => import("../kit/ImageTools").then((m) => ({ default: m.FaviconTool })),
  "split-image-for-instagram": () => import("../kit/ImageTools").then((m) => ({ default: m.GridSplitTool })),
  "passport-photo": () => import("../kit/ImageTools").then((m) => ({ default: m.PassportPhotoTool })),
  "photo-signature-resizer": () => import("../kit/FormPhotoTool").then((m) => ({ default: m.FormPhotoTool })),
  "fix-webm": () => import("../kit/FixWebmTool").then((m) => ({ default: m.FixWebmTool })),
  "codec-test": () => import("../kit/CodecTestTool").then((m) => ({ default: m.CodecTestTool })),
  "color-picker": () => import("../kit/PictureReaders").then((m) => ({ default: m.ColorPickerTool })),
  "image-to-base64": () => import("../kit/PictureReaders").then((m) => ({ default: m.ImageBase64Tool })),
  "screen-recorder": () => import("../kit/Recorders").then((m) => ({ default: m.ScreenRecorderTool })),
  "webcam-recorder": () => import("../kit/Recorders").then((m) => ({ default: m.WebcamRecorderTool })),
  "voice-recorder": () => import("../kit/Recorders").then((m) => ({ default: m.VoiceRecorderTool })),
  "gif-maker": () => import("../kit/GifTools").then((m) => ({ default: m.GifMakerTool })),
  "crop-gif": () => import("../kit/GifTools").then((m) => ({ default: m.CropGifTool })),
  "rotate-gif": () => import("../kit/GifTools").then((m) => ({ default: m.RotateGifTool })),
  "reverse-gif": () => import("../kit/GifTools").then((m) => ({ default: m.ReverseGifTool })),
  "gif-speed": () => import("../kit/GifTools").then((m) => ({ default: m.GifSpeedTool })),
  "gif-text": () => import("../kit/GifTools").then((m) => ({ default: m.GifTextTool })),
  "gif-to-frames": () => import("../kit/GifTools").then((m) => ({ default: m.GifFramesTool })),
  "animated-webp": () => import("../kit/GifTools").then((m) => ({ default: m.AnimatedWebpTool })),
  "apng-converter": () => import("../kit/GifTools").then((m) => ({ default: m.ApngTool })),
};

const components = new Map<string, ComponentType>();

export function hasMoreTool(slug: string): boolean {
  return slug in loaders;
}

/**
 * Prerendering and hydration both show the placeholder (a lazy component cannot render on the server), so the
 * server and the first browser render agree. The placeholder keeps the page the same height until the tool arrives.
 */
export function MoreTool({ slug }: { slug: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const fallback = (
    <div className="tool-loading" style={{ minHeight: 640 }} role="status" aria-live="polite">
      Loading the tool…
    </div>
  );
  const load = loaders[slug];
  if (!load || !ready) return fallback;
  let Component = components.get(slug);
  if (!Component) {
    Component = lazy(load);
    components.set(slug, Component);
  }
  return (
    <Suspense fallback={fallback}>
      <Component />
    </Suspense>
  );
}
