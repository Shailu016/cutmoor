import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Why iPhone photos refuse to open, and what converting changes",
  intro: "iPhones save photos as HEIC because it takes about half the space of JPG. Windows programs, web forms and older phones often cannot read it.",
  sections: [
    {
      heading: "What we got from a 10-megapixel HEIC",
      paragraphs: [
        "Our test file was 4032 × 2520 pixels and 3.8 MB. At the default quality of 90% it became a JPG of 1.7 MB at the same pixel size.",
      ],
      table: {
        headers: ["Saved as", "File size", "Pixels", "Good for"],
        rows: [
          ["Original HEIC", "3.8 MB", "4032 × 2520", "Keeping on your iPhone"],
          ["JPG, 90%", "1.7 MB", "4032 × 2520", "Email, forms, Windows, printing"],
          ["PNG", "13.7 MB", "4032 × 2520", "Editing again without further loss"],
        ],
        caption: "An illustrated landscape saved as HEIC. A real camera photo has more fine grain, so its JPG is often larger than the HEIC.",
      },
    },
    {
      heading: "The first photo is slower",
      paragraphs: [
        "Safari can open HEIC by itself. Chrome, Edge and Firefox cannot, so this page fetches a 3 MB decoder the first time you add one. After that it is kept by your browser. The photo itself never travels anywhere; only the decoder is downloaded.",
        "A 48-megapixel photo from a recent iPhone Pro is scaled down while it is converted, from 8064 × 6048 to about 4730 × 3547, because browsers cannot draw a larger picture. That is still more than enough for an A3 print.",
      ],
    },
    {
      heading: "Stop the problem at the source",
      paragraphs: [
        "If you send photos to Windows users often, you can have the iPhone save JPG from now on. Open Settings, then Camera, then Formats, and choose Most Compatible. Photos you have already taken stay HEIC, and new ones use roughly twice the storage.",
      ],
      bullets: [
        "A Live Photo converts to its still picture; the short video is not included.",
        "Location, date and camera details are not copied into the JPG.",
        "If a form asks for a file under a set size, such as 200 KB, drop the HEIC straight into Compress image instead.",
      ],
    },
  ],
  faqs: [],
};
