import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Quarter turns, small tilts, and what each one costs",
  intro: "Turning a photo on its side and straightening a horizon look like the same job. They are not: one only moves pixels around, the other has to redraw them.",
  sections: [
    {
      heading: "Why the format matters when you turn a photo",
      paragraphs: ["We gave a 4000 × 2500 JPG of 2.1 MB a quarter turn and saved it three ways. Each result is 2500 × 4000."],
      table: {
        headers: ["Save as", "File size", "Comment"],
        rows: [
          ["JPG, 92%", "1.9 MB", "The sensible choice for photos."],
          ["WebP, 92%", "1.4 MB", "Smaller, for websites and newer apps."],
          ["PNG", "14.3 MB", "No further loss, at seven times the size."],
        ],
      },
    },
    {
      heading: "Straightening a horizon",
      paragraphs: [
        "The Fine tilt slider moves in half-degree steps, up to 45 degrees either way. Most crooked photos need between one and three degrees. Line the sea, a window frame or a door up with the edge of the preview.",
        "A tilted rectangle no longer fits its frame, so the picture grows and four empty triangles appear in the corners. PNG and WebP leave them see-through, and JPG fills them with the colour you pick. Run the result through Crop image to cut them off.",
      ],
      callout: "Tilting by 5 degrees turns a 4000 × 3000 photo into 4247 × 3338. If the result would pass 16.7 million pixels, the button stays off; make the photo smaller first.",
    },
    {
      heading: "When the photo looks right on your phone but sideways elsewhere",
      paragraphs: [
        "Phones often store the picture sideways along with a note that says which way is up. Some programs ignore the note. Turn the photo here and the pixels themselves are stored upright, so every program shows it the same way.",
      ],
    },
  ],
  faqs: [],
};
