import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Planning a GIF from still pictures",
  intro: "Three choices shape the result: the width, how long each picture stays, and which picture comes first. Width matters most for the file size.",
  sections: [
    {
      heading: "Width against file size",
      paragraphs: ["We made the same three-picture GIF at three widths. Doubling the width roughly triples the file."],
      table: {
        headers: ["Width", "Size in pixels", "File"],
        rows: [
          ["240 px", "240 × 135", "36 KB"],
          ["480 px", "480 × 270", "112 KB"],
          ["800 px", "800 × 450", "296 KB"],
        ],
        caption: "Three pictures. Every picture you add takes about a third of these figures again.",
      },
      callout: "Twenty pictures at 800 pixels would land near 2 MB. Many email programs and forums prefer GIFs under 1 MB.",
    },
    {
      heading: "The first picture sets the frame",
      paragraphs: [
        "Every later picture is made to fit inside the first one's shape. Put an upright photo first and all your wide ones shrink to fit its narrow frame, with empty space above and below. Move the widest or most typical picture to the top of the list.",
        "Pictures are never enlarged beyond the first one's width either. If that one is 300 pixels wide, choosing 800 still gives you 300.",
      ],
    },
    {
      heading: "How long should each picture stay?",
      paragraphs: ["All pictures stay on screen for the same time, so choose for the one that takes longest to read."],
      bullets: [
        "0.1 or 0.2 seconds: movement, such as a burst of photos from a phone.",
        "0.5 seconds: before-and-after swaps and simple product angles.",
        "1 or 2 seconds: screenshots, steps and anything with words.",
      ],
    },
    {
      heading: "Prepare the pictures first",
      paragraphs: [
        "A GIF holds at most 256 colours, shared by all the pictures. Photos with skies and skin show speckles; drawings, charts and screenshots look clean. If your photos come out rough, [a slideshow video](/tools/slideshow-maker) keeps every colour.",
        "Give all the pictures the same shape before you start. Cut them to the same ratio in Crop image, and the animation will not jump or show empty bands. You can add between 2 and 100 pictures, but past twenty or so a video is almost always the smaller file.",
      ],
    },
  ],
  faqs: [],
};
