import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Tightening a recording without making it sound cut",
  intro: "Taking out pauses saves listeners time, but speech needs some air. The settings decide what counts as silence and how much of it stays.",
  sections: [
    {
      heading: "The same talk with four settings",
      paragraphs: [
        "Our test was 46 seconds of speech with more than a dozen pauses, from under half a second to over four. Background noise was left on Normal.",
      ],
      table: {
        headers: ["Shorten pauses over", "Leave", "New length", "Time saved"],
        rows: [
          ["0.5 seconds", "0.3 seconds", "27.9 seconds", "18 seconds"],
          ["1 second, the default", "0.3 seconds", "28.3 seconds", "18 seconds"],
          ["2 seconds", "0.3 seconds", "34.5 seconds", "12 seconds"],
          ["0.5 seconds", "Cut fully", "25.6 seconds", "21 seconds"],
        ],
        caption: "A computer-read voice. We ran it again with room noise added, and the lengths came out within a second of these.",
      },
    },
    {
      heading: "Choosing the noise level",
      paragraphs: [
        "The tool cannot tell a voice from a fan; it only knows loud from quiet. Quiet room treats almost nothing as silence and suits a recording made with a good microphone. Noisy background treats more as silence and is meant for cafés, cars and fans.",
        "If the ends of words disappear, the level is too strong. Go one step towards Quiet room. If nothing was removed at all, go the other way.",
      ],
      callout: "Keep 0.3 seconds of each pause unless you have a reason not to. Cut fully sounds breathless after a minute.",
    },
    {
      heading: "What it is not for",
      paragraphs: ["Quiet passages in music count as silence too, so use it on speech only."],
      bullets: [
        "A video file gives you its sound only. The picture is not cut to match.",
        "Filler words such as “um” are sounds, not silence, and they stay.",
        "Coughs and bangs stay as well. Cut those by hand in MP3 cutter.",
        "To make the file as small as possible, tighten it here first and then use Compress audio.",
      ],
    },
  ],
  faqs: [],
};
