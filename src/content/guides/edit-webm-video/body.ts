import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "Pick the job, not the format",
      paragraphs: [
        "You do not have to convert a WebM before you edit it. Each tool below opens a WebM as it is and gives you back an MP4, which phones, chat apps and most editors accept.",
      ],
      bullets: [
        "Cut the start or the end: [Trim video](/tools/trim). Type a start and an end time.",
        "Cut away the edges: [Crop video](/tools/crop-video). Drag the box over the part to keep.",
        "Change the shape or size, such as upright for a phone: [Resize video](/tools/resize).",
        "Play it backwards, sound included: [Reverse video](/tools/reverse-video).",
        "Take the sound out: [Mute video](/tools/mute-video).",
        "Turn it the right way up: [Rotate video](/tools/rotate-video).",
        "Only change the format: [Convert video](/tools/convert).",
      ],
      callout: "Several changes to make? Trim first. Every later step then has less video to work through.",
    },
    {
      heading: "What we measured",
      paragraphs: [
        "We ran one 20-second WebM through the tools in Chrome on a Windows laptop. It was 1920 × 1080, 30 pictures a second, VP9 with Opus sound, and 16.5 MB. Every result kept the full 20 seconds and all 600 pictures.",
      ],
      table: {
        headers: ["Job", "Result", "Time"],
        rows: [
          ["Trim, keeping the whole clip", "1.4 MB", "46 seconds"],
          ["Resize to 1080 × 1920", "1.6 MB", "92 seconds"],
          ["Reverse", "19.0 MB", "11 seconds"],
          ["Mute", "1.0 MB", "49 seconds"],
          ["Rotate", "1.4 MB", "67 seconds"],
          ["Convert to MP4", "1.4 MB", "53 seconds"],
          ["Compress, at its first setting", "7.3 MB", "7 seconds"],
        ],
        caption: "The clip was a computer-drawn test pattern saved at a high setting, so it shrank far more than filmed video will. The times are the useful part.",
      },
    },
    {
      heading: "Screen recordings are a special kind of WebM",
      paragraphs: [
        "A recording made inside a browser, by a screen recorder or a meeting page for example, is usually a WebM that does not say how many pictures a second it holds. Some programs then guess wrong. The video seems to freeze, the progress bar hardly moves, or the length shows as zero.",
        "Our tools had this fault too, until December 2026. They now keep each picture at the moment it was recorded. A 12-second recording at 1280 × 720 went through Trim video in 21 seconds, kept all 342 of its pictures, and the sound stayed in step.",
        "If nothing is wrong with a recording except its missing length, you do not need to save it again. Repair WebM writes the length back in and leaves the picture alone.",
      ],
    },
    {
      heading: "A see-through background is lost",
      paragraphs: [
        "WebM can hold a transparent background, which is why stickers and stream overlays use it. MP4 cannot. When we put a transparent WebM through Trim video and Convert video, the empty area came out solid black.",
        "Choosing WebM as the output does not bring it back, because the transparency is dropped when the file is read. For an overlay, use a desktop editor that can export WebM with an alpha channel.",
      ],
    },
    {
      heading: "If you need a WebM at the end",
      paragraphs: [
        "Do your editing first, then open the MP4 in Convert video and choose WebM. It saves VP8 video with Vorbis sound, which every current browser plays. Expect a bigger file than the MP4: a 6-second clip gave us 689 KB as MP4 and 2.4 MB as WebM.",
        "Each save loses a little detail, so keep your first WebM until you have watched the result.",
      ],
    },
  ],
  faqs: [
    {
      question: "Can I cut a WebM without converting it?",
      answer:
        "Not here. Trim video makes a new MP4 so that the cut lands exactly on the time you typed. A desktop program that copies the video can keep it as WebM, but its cuts land only on certain pictures.",
    },
    {
      question: "Why does my WebM show no length?",
      answer:
        "Browsers write a recording while it is still running, so the length is often never filled in. The video is fine. Saving it again with Trim video or Convert video gives you a file with a proper length.",
    },
    {
      question: "Which WebM files will not open?",
      answer:
        "VP8 and VP9 files work in all of these tools. A WebM that holds AV1 video opens only in Compress video and Reverse video, so run it through Compress video first and edit the MP4 it gives you.",
    },
  ],
};
