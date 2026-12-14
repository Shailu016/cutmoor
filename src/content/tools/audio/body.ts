import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Which format to save, and how big it gets",
  intro: "The sound in most phone videos is already compressed. Choosing a higher number later cannot add anything back, so the aim is to keep what is there without wasting space.",
  sections: [
    {
      heading: "Thirty seconds of sound in five versions",
      paragraphs: [
        "We took the sound out of one 30-second 1080p video. The video was 26.4 MB, and none of the sound files came near that.",
      ],
      table: {
        headers: ["Format", "30 seconds", "An hour would be about"],
        rows: [
          ["MP3, 128 kbps", "470 KB", "55 MB"],
          ["MP3, 192 kbps", "704 KB", "82 MB"],
          ["MP3, 320 kbps", "1.1 MB", "138 MB"],
          ["M4A", "480 KB", "56 MB"],
          ["WAV", "5.5 MB", "660 MB"],
        ],
        caption: "Each of these took between one and six seconds on a laptop.",
      },
    },
    {
      heading: "Choosing between them",
      paragraphs: ["The question is what happens to the file next."],
      bullets: [
        "A talk, a lecture or a voice note you will listen to once: MP3 at 128.",
        "Music, or a file you will keep: MP3 at 192, or M4A if you use Apple devices.",
        "Sound you are about to edit, clean up or send for transcription: WAV. It is large, but nothing more is lost on the way.",
        "320 is rarely worth it here. A phone video usually holds sound at 128 to 256 to begin with.",
      ],
    },
    {
      heading: "If you get a message instead of a file",
      paragraphs: [
        "“No audio track” means the video really is silent. Screen recordings are the usual reason, because most recorders leave sound off unless you switch it on. Play the video with the volume up to make sure.",
        "When a video carries several sound tracks, such as two languages, the first one is taken. Only use sound you have the right to use: taking the music from someone else's video does not make it yours.",
      ],
    },
  ],
  faqs: [],
};
