import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Cropping without losing sharpness",
  intro: "This page cuts pixels away and leaves the rest alone. It does not shrink or enlarge what you keep, so the part inside the box stays as sharp as it was.",
  sections: [
    {
      heading: "How many pixels are left",
      paragraphs: ["We cropped a 4000 × 2500 photo of 2.1 MB to three shapes, each time with the largest box that fits."],
      table: {
        headers: ["Shape", "Pixels left", "File size", "Used for"],
        rows: [
          ["1:1 square", "2500 × 2500", "1.2 MB", "Profile pictures, product grids"],
          ["16:9 wide", "4000 × 2250", "1.7 MB", "Video thumbnails, slides"],
          ["9:16 story", "1406 × 2500", "674 KB", "Stories and phone wallpapers"],
        ],
        caption: "JPG at the default 92% quality.",
      },
      callout: "The result is as large as your box, not the size a website asks for. If you need exactly 1080 × 1080, crop here and then use Resize image.",
    },
    {
      heading: "Where to put the edges",
      paragraphs: ["Cropping is the cheapest way to improve a photo, because it removes whatever was pulling the eye away."],
      bullets: [
        "Leave space in the direction a person is looking or walking.",
        "Do not cut through joints. Crop between the waist and the chest, or between the knee and the hip, rather than at the wrist or the ankle.",
        "Check all four corners. A stray bag strap or a bright sign in a corner is easy to miss while you look at the face.",
      ],
    },
    {
      heading: "Round pictures",
      paragraphs: [
        "Tick Round (circle) crop for an avatar. The box locks to a square and the corners become see-through, so the file is saved as PNG or WebP. If you pick JPG, the corners are filled with a colour, white unless you change it.",
        "Most social networks round the picture for you. Upload a plain square there and use the circle only for documents, slides and websites that show the file as it is.",
      ],
    },
  ],
  faqs: [],
};
