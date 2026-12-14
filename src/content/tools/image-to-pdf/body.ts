import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Turning phone photos into a document someone can print",
  intro: "Landlords, schools and offices ask for one PDF, and you have a handful of photos. Three settings decide how it turns out: page size, margin and quality.",
  sections: [
    {
      heading: "How large the PDF will be",
      paragraphs: ["We put three pictures together, 2.2 MB in all, and changed only the quality."],
      table: {
        headers: ["Quality", "PDF size", "When to use it"],
        rows: [
          ["Smaller file", "1.0 MB", "Email and upload forms with a limit. Text in photos stays readable."],
          ["Good", "2.0 MB", "The default, fine for most things."],
          ["Best", "2.7 MB", "Photos you want printed large."],
        ],
        caption: "A4 pages with a small margin, three JPG pictures.",
      },
    },
    {
      heading: "A4, US Letter or the picture's own size",
      paragraphs: [
        "Choose A4 or US Letter for anything that will be printed or filed. Wide pictures turn the page on its side by themselves, and each picture is centred inside the margin.",
        "Same as picture makes each page the exact shape of the photo, with no white border. It reads well on a screen but prints badly: a 4000-pixel photo asks for a page more than a metre wide.",
      ],
    },
    {
      heading: "Make photographed papers readable",
      paragraphs: [
        "The tool keeps your photos as they are. It does not straighten pages or turn grey paper white, so a minute spent on the photos pays off.",
      ],
      bullets: [
        "Hold the phone flat above the page, in daylight, with your shadow outside the frame.",
        "Cut the desk away in Crop image before you add the photo here.",
        "Add up to 100 pictures and put them in order before you press Make PDF. The first in the list is page one.",
        "The PDF holds pictures, not text. You cannot search it or copy words from it.",
      ],
    },
    {
      heading: "Getting it under an upload limit",
      paragraphs: [
        "Many forms refuse anything over 2 or 5 MB. Choose Smaller file first. If that is not enough, the photos themselves are too big: run each one through Resize image at about 1600 pixels on the long side, which is still sharp on an A4 page, and add those instead.",
        "Splitting helps too. Two PDFs of ten pages are easier to send than one of twenty, and a reader on a phone will thank you. iPhone photos can go straight in as HEIC; we mixed HEIC, WebP, AVIF and a GIF in one PDF and every page came out.",
      ],
    },
  ],
  faqs: [],
};
