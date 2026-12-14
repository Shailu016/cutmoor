import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Which size, and what happens to the edges",
  intro: "A photo rarely has the same shape as the place you are posting it. Resizing is mostly a decision about what to do with the part that does not fit.",
  sections: [
    {
      heading: "One photo at four common sizes",
      paragraphs: [
        "We took a 4000 × 2500 JPG of 2.1 MB and saved it with four of the presets, leaving quality at 88%. Every version is far smaller than the original, because there are far fewer pixels to store.",
      ],
      table: {
        headers: ["Preset", "Size in pixels", "File we got", "What was cut"],
        rows: [
          ["Instagram post", "1080 × 1350", "198 KB", "Half of the width, 25% from each side"],
          ["Story / Reel", "1080 × 1920", "301 KB", "Almost two thirds of the width"],
          ["YouTube thumbnail", "1280 × 720", "129 KB", "A tenth of the height"],
          ["Link preview", "1200 × 630", "108 KB", "A sixth of the height"],
        ],
        caption: "Crop to fill, JPG, 88% quality. Your own photo will give different file sizes.",
      },
    },
    {
      heading: "Crop to fill or pad to fit",
      paragraphs: [
        "Crop to fill enlarges the photo until it covers the whole frame, then trims the overflow equally on both sides. It looks best in a feed, but it always keeps the middle. If your subject stands near an edge, they may lose an arm.",
        "Pad to fit keeps the entire photo and fills the leftover space with a colour. Choose it for product shots, screenshots and anything with text near the border. PNG and WebP can leave that space see-through; JPG cannot, so it uses your background colour.",
      ],
      callout: "Subject off to one side? Cut the photo to shape in Crop image first, where you place the box yourself, then come back and choose the preset.",
    },
    {
      heading: "Why a bigger number does not make a sharper photo",
      paragraphs: [
        "You can type any size from 16 to 8,192 pixels a side, but enlarging only spreads the existing detail over more pixels. A 600-pixel picture saved at 2400 pixels looks soft and takes more space.",
        "There is also a ceiling of 16.7 million pixels in total. Ask for 6000 × 6000 and you get 4096 × 4096, because browsers cannot reliably draw anything larger.",
      ],
    },
  ],
  faqs: [],
};
