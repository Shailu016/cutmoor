import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "What your photo says about you before anyone looks at it",
  intro: "A phone photo carries a small label you never see: when it was taken, with which phone, and often the exact spot. This page shows you the label, then removes it.",
  sections: [
    {
      heading: "What was inside our test photo",
      paragraphs: [
        "We gave a 2.1 MB photo the kind of label a phone writes, then cleaned it here. The page warned about the location before we pressed the button.",
      ],
      table: {
        headers: ["Hidden item", "Before", "After"],
        rows: [
          ["GPS position", "47.5533, 8.3083", "Gone"],
          ["Date and time", "1 December 2026, 08:30", "Gone"],
          ["Phone make and model", "Present", "Gone"],
          ["Picture", "4000 × 2500", "4000 × 2500, same pixels"],
        ],
        caption: "Four decimal places of GPS is accurate to about ten metres, enough to pick out a house.",
      },
    },
    {
      heading: "Cleaning without touching the picture",
      paragraphs: [
        "JPG, PNG and WebP files are stored in blocks, and the hidden details sit in blocks of their own. The tool takes those out and leaves the picture block as it is, so nothing is compressed again and no quality is lost. One number may stay behind in a JPG: the one that says which way up the photo goes.",
        "HEIC, AVIF and GIF files cannot be cleaned this way. They are redrawn and saved as a JPG or PNG, which removes the details but does re-save the picture.",
      ],
      callout: "Photos with a wide colour range can look slightly duller afterwards, because the colour profile can identify a device and is removed too.",
    },
    {
      heading: "When it is worth doing",
      paragraphs: ["Large social networks usually strip these details from the copy they show. Many other places do not."],
      bullets: [
        "Selling something from home on a marketplace or forum.",
        "Sending photos as files in email or a chat app, rather than as pictures.",
        "Posting pictures of children, or of a place you visit every day.",
        "Uploading to your own website, where the file is served exactly as you saved it.",
      ],
    },
  ],
  faqs: [],
};
