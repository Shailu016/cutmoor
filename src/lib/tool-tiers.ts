/**
 * Small single-step tools. They work like every other tool and stay on the tools page and in search on the site, but
 * their pages hold little beyond the tool itself, so they are kept out of search engines, the sitemap and the ad
 * program. Move a tool out of this list only when its page has something of its own to say (a body in content/tools).
 */
export const MINOR_TOOLS: ReadonlySet<string> = new Set([
  "crop-video", "loop-video", "add-text-to-video", "video-filters", "fade-video", "blur-video", "video-volume", "change-fps", "freeze-frame",
  "side-by-side-video", "picture-in-picture", "resize-gif", "video-to-frames", "crop-gif", "rotate-gif", "reverse-gif", "gif-speed",
  "gif-text", "gif-to-frames", "animated-webp", "apng-converter", "screen-recorder", "webcam-recorder", "reverse-audio", "voice-recorder",
  "audio-converter", "change-volume", "audio-speed", "change-pitch", "round-corners", "image-filters", "favicon-generator", "image-to-base64",
  "color-picker", "collage-maker", "combine-images", "meme-maker", "add-text-to-photo", "split-image-for-instagram", "passport-photo",
  "watermark-image",
]);

export const isMinorTool = (slug: string): boolean => MINOR_TOOLS.has(slug);
