import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "JPG, PNG or WebP: what each one does to your file",
  intro: "The right format depends on what is in the picture. We converted the same two pictures in every direction to show how far apart the results are.",
  sections: [
    {
      heading: "The same picture in different formats",
      paragraphs: [
        "The first picture is a 2400 × 1500 PNG. The second is a 4000 × 2500 JPG photo. Quality was left at 90% where the format has a setting.",
      ],
      table: {
        headers: ["From", "To", "Before", "After"],
        rows: [
          ["PNG", "JPG", "4.7 MB", "609 KB"],
          ["PNG", "WebP", "4.7 MB", "474 KB"],
          ["JPG", "WebP", "2.1 MB", "1.2 MB"],
          ["JPG", "PNG", "2.1 MB", "14.6 MB"],
        ],
        caption: "Pixel size was not changed in any of these runs.",
      },
      callout: "Look at the last row. Turning a JPG photo into a PNG made the file seven times bigger and no sharper. Do it only when a program insists on PNG.",
    },
    {
      heading: "Pick by content, not by habit",
      paragraphs: [
        "A photo has soft changes of colour everywhere, which JPG and WebP handle well. A logo, a chart or a screenshot has hard edges and flat areas, and those get a faint dirty halo when saved as JPG.",
      ],
      bullets: [
        "Photo for an email, a form or an old program: JPG. Everything opens it.",
        "Photo for your own website: WebP. It was the smallest in every test above.",
        "Logo, screenshot, or anything with a see-through background: PNG.",
      ],
    },
    {
      heading: "What gets lost on the way",
      paragraphs: [
        "JPG has no transparency. When the picture has see-through parts, a colour picker appears so you can choose what goes behind them; white is the default.",
        "An animated GIF becomes a single still, its first picture. To keep it moving, use GIF to MP4 instead. The camera model, date and location stored in a photo are left out of the new file, which is usually what you want before sharing.",
      ],
    },
  ],
  faqs: [],
};
