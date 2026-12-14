/**
 * Sentences that are equally true of every tool. They are said once, on the "How we test" page, and left out of the
 * tool pages, so a tool page only says what is particular to that tool.
 */
export const SHARED_LIMITS: { title: string; text: string }[] = [
  { title: "Memory is the ceiling", text: "Your file is opened inside the browser tab, so the device's memory sets the limit rather than a plan or a quota. A very large file can fail with an out-of-memory error, and phones reach that point sooner than computers. Keep the original until you have checked the result." },
  { title: "Video is encoded again", text: "Any tool that writes a video makes a new H.264 file, so the result is close to the original but never identical bit for bit. Most tools encode on one thread, so long or high-resolution clips take longer." },
  { title: "Lossy formats lose a little each time", text: "Saving again as MP3, M4A, OGG, JPG or WebP costs some detail. When a file will be edited several times, use WAV, FLAC or PNG until the last step." },
  { title: "Pictures are capped at 16.7 megapixels", text: "Browsers limit how large a canvas can be. Pictures above 16,777,216 pixels, or 16,384 pixels on one side, are scaled down before they are saved." },
  { title: "Tags may or may not survive", text: "Titles and similar tags can be copied into a converted video or sound file, and we have not checked every kind. Pictures drawn again lose their camera and location details. To be certain, use Remove photo metadata." },
];

const REPEATED = new Set<string>([
  "Video is re-encoded, so the output is never bit-for-bit identical to the original.",
  "The FFmpeg fallback encoder is single-threaded, so long or high-resolution videos take longer on that route.",
  "Browser memory is the real size limit. Very large files can fail with an out-of-memory error; keep the original.",
  "Video metadata such as the title tag is copied to the output. We did not test every tag type, so assume other tags, including location, may be copied too.",
  "The encoder runs in your browser on one thread, so long or high-resolution videos take longer.",
  "Tags such as the title may be copied to the output. We did not test every tag type.",
  "Tags such as the title may be copied to the output.",
  "The picture size is kept unless this tool changes it.",
  "The source size is kept unless a setting changes it.",
  "Tags in the source are not guaranteed to be copied.",
  "Everything is held in memory while it is processed, so very large files can fail, especially on phones.",
  "Output is capped at 16,777,216 pixels and 16,384 px per edge; larger images are scaled down.",
  "Output is capped at 16,777,216 pixels and 16,384 px per edge; larger pictures are scaled down.",
  "Images are re-encoded through the browser's canvas, which drops EXIF data such as camera model and location.",
  "Everything runs in memory, so very large photos can fail on phones.",
  "Up to 16,777,216 pixels total and 16,384 px on the longest edge.",
  "Encoded by your browser's own JPEG, PNG, and WebP encoders.",
  "PNG and WebP keep transparency. JPG has none, so transparent areas are filled with the colour you choose.",
  "PNG and WebP keep transparency. JPG has none, so transparent areas are filled with the background colour you choose.",
  "Re-drawing a picture through the canvas drops hidden data such as GPS and camera model.",
  "Lossy outputs (MP3, M4A, OGG) are encoded again, which loses a little detail. Choose WAV or FLAC to avoid that.",
  "Only the first sound track of a file is used. Cover art and other tracks are left out.",
  "FFmpeg runs in your browser on one thread; a long file can take a while on a phone.",
  "Sound only. Sample rate is kept, except where a tool notes otherwise.",
  "Camera and location details are not copied into the new picture.",
  "Very large results are scaled down to 16 megapixels, the most every browser can draw.",
  "Drawn on the browser's canvas. Saving again as JPG or WebP loses a little detail.",
  "H.264 video and AAC sound in an MP4 file.",
  "H.264 video with AAC audio at 160 kbps.",
  "Same encoders as the Audio converter.",
  "Not applicable.",
  "Not copied.",
]);

export const isSharedFact = (text: string): boolean => REPEATED.has(text);
