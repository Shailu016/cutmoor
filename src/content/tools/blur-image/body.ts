import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Blur, pixels or a black box: which one really hides it",
  intro: "All three cover something up. Only one of them is certain, and the difference matters when the thing you are hiding is a name or an account number.",
  sections: [
    {
      heading: "Use the right cover for the job",
      paragraphs: [
        "Blur and pixelation are made from what lies underneath, so a trace of it is left. With short text in a known font, people have worked the original out again. A black box keeps nothing.",
      ],
      table: {
        headers: ["Cover", "What is left underneath", "Use it for"],
        rows: [
          ["Pixelate", "An average colour for each square", "Faces in a crowd, number plates in holiday photos"],
          ["Blur", "A smeared version of the original", "Backgrounds, screens, posters"],
          ["Black box", "Nothing", "Names, addresses, card numbers, passwords, signatures"],
        ],
      },
      callout: "If it would hurt you for someone to read it, use Black box.",
    },
    {
      heading: "Getting a strong enough blur",
      paragraphs: [
        "Strength is measured against the longest side of each box. A box 200 pixels long at the default strength of 7 is cut into squares of 35 pixels, which leaves a number plate only about six squares wide.",
        "Draw the box a little wider than the thing you are hiding. With text, cover the whole line and not only the letters, because the length of a word is a clue too. One long thin box gives very large squares; several short ones look tidier.",
      ],
    },
    {
      heading: "The size of the file barely changes",
      paragraphs: [
        "We hid one area of a 4000 × 2500 photo of 2.1 MB with each method. All three came out at 1.8 MB with the same pixel size, and the rest of the picture is unchanged apart from being saved once more. Camera and location details are dropped as well.",
      ],
      bullets: [
        "All boxes in one go share the same cover. To mix them, run the saved picture through again.",
        "Nothing is found automatically. Check reflections, name badges and screens in the background yourself.",
        "The cover is part of the saved picture. Nobody can lift it off, and neither can you, so keep your original.",
      ],
    },
  ],
  faqs: [],
};
