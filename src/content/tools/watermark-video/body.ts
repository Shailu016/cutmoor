import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "A mark people notice without being annoyed by it",
  intro: "A watermark has two jobs: to say where the video came from, and to be hard to cut off. Making it large helps with neither.",
  sections: [
    {
      heading: "Size and position",
      paragraphs: [
        "The size is a share of the video's width, so the mark looks the same on a small clip and on a 4K one. These are the sizes on a 1920-pixel-wide video.",
      ],
      table: {
        headers: ["Width setting", "On 1920 × 1080", "On 1080 × 1920", "Good for"],
        rows: [
          ["10%", "192 pixels", "108 pixels", "A small logo"],
          ["22%, the default", "422 pixels", "238 pixels", "A website name or a handle"],
          ["50%", "960 pixels", "540 pixels", "Previews and drafts you do not want reused"],
        ],
      },
      callout: "On upright videos avoid the bottom and the right edge. Instagram, TikTok and YouTube cover both with buttons and text. Top left is the safe corner.",
    },
    {
      heading: "Text or a logo",
      paragraphs: [
        "Text needs no preparation. Type a name or a web address, up to four short lines, and keep the dark outline switched on so it can be read on snow as well as at night.",
        "A logo should be a PNG with a see-through background. A JPG logo brings its white box along. Wide, simple logos work best; fine lines disappear once the mark is under about 100 pixels.",
      ],
    },
    {
      heading: "What a watermark can and cannot do",
      paragraphs: [
        "The mark is drawn into every picture of the video. On a six-second clip at 1280 × 720 that took 14 seconds on a laptop, so expect a few minutes for a longer one.",
      ],
      bullets: [
        "A mark in a corner can be cropped away. One near the centre at 30% opacity is much harder to remove.",
        "It stays for the whole video. For a name that shows for five seconds, use Add text to video.",
        "It is part of the picture from now on. Keep the original without it.",
        "It shows who made the video. It does not stop copying and is not a legal protection by itself.",
      ],
    },
  ],
  faqs: [],
};
