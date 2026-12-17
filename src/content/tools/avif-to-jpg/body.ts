import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Why pictures from the web turn up as AVIF, and what a JPG costs",
  intro: "Websites send AVIF because it is small and loads fast. That is good for the website and awkward for you when the saved file will not open anywhere else.",
  sections: [
    {
      heading: "What we got from three AVIF files",
      paragraphs: [
        "We converted three AVIF files at the default quality of 90%. Every JPG kept the exact width and height of the AVIF, and the colours stayed within about one step in 255 of the original.",
      ],
      table: {
        headers: ["Picture", "AVIF", "JPG in Chrome", "JPG in Firefox"],
        rows: [
          ["Illustrated landscape, 4000 × 2500", "597 KB", "1.6 MB", "1.9 MB"],
          ["Photo saved from a web page, 1280 × 720", "20 KB", "86 KB", "113 KB"],
          ["Logo with a transparent background, 1000 × 1000", "11 KB", "29 KB", "56 KB"],
        ],
        caption: "Each took under a second. Chrome and Firefox use different JPG encoders, so the same picture comes out at a different size.",
      },
    },
    {
      heading: "Expect the JPG to be bigger",
      paragraphs: [
        "In our tests the JPG was three to five times the size of the AVIF. That is not a fault: AVIF is a much newer way of packing a picture, and JPG needs more bytes for the same look.",
        "If the file has to fit a limit, such as an upload form that takes 200 KB at most, lower the quality here, or put the JPG through Compress image and type the size you need.",
      ],
    },
    {
      heading: "Transparent pictures",
      paragraphs: [
        "JPG has no way to store a see-through area. Our logo came out with a white background, the default colour, and you can pick another one before converting. Choose PNG instead if the picture will sit on top of something else, like a logo on a slide.",
      ],
      bullets: [
        "An animated AVIF converts to its first picture only.",
        "Location and camera details are not copied into the JPG.",
        "Pictures larger than 16 million pixels are scaled down, because browsers cannot draw anything bigger.",
      ],
    },
    {
      heading: "If the page cannot read your file",
      paragraphs: [
        "Your browser does the decoding, so it needs to understand AVIF itself. Current Chrome, Edge and Firefox do, and so does Safari from version 16 on a Mac, iPhone or iPad. An older browser shows a message rather than saving a broken JPG.",
        "Have many formats to convert, or a WebP, PNG or SVG? Convert image takes them all and works the same way.",
      ],
    },
  ],
  faqs: [],
};
