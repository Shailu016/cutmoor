import type { ToolDef } from "./tools";
import { entry } from "./tool-entry";

/** Screen, webcam, and voice recorders. Their titles and page text are in content/tool-pages/record.ts. */
export const RECORD_TOOLS: ToolDef[] = [
  entry("video", "record", {
    slug: "screen-recorder",
    name: "Screen recorder",
    short: "Record a screen, window, or tab.",
    icon: "screen",
    accent: "violet",
    keywords: ["screen recorder", "record screen online", "screen capture video", "record browser tab"],
    related: ["webcam-recorder", "trim", "video-to-frames"],
  }),
  entry("video", "record", {
    slug: "webcam-recorder",
    name: "Webcam recorder",
    short: "Record video from your camera.",
    icon: "camera",
    accent: "sky",
    keywords: ["webcam recorder", "record video online", "camera recorder", "record myself"],
    related: ["screen-recorder", "voice-recorder", "trim"],
  }),
  entry("audio", "record", {
    slug: "voice-recorder",
    name: "Voice recorder",
    short: "Record your voice and save it.",
    icon: "mic",
    accent: "lime",
    keywords: ["voice recorder", "record audio online", "microphone recorder", "voice memo"],
    related: ["audio-converter", "audio-cutter", "remove-silence"],
  }),
];
