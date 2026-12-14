import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Turning a video for good",
  intro: "A video can look right on your phone and lie on its side everywhere else. Turning it here changes the picture itself, so it plays the same way wherever it goes.",
  sections: [
    {
      heading: "Why it happens",
      paragraphs: [
        "Phones film in one direction and add a note saying “turn this before showing it”. The phone reads the note. Some computer programs, televisions and websites ignore it. After a turn here the note is no longer needed.",
        "The other common cause is a phone held flat over a table when the recording starts. It guesses a direction, and it often guesses wrong.",
      ],
    },
    {
      heading: "Which button to press",
      paragraphs: ["Look at the top of a person's head in the sideways video."],
      table: {
        headers: ["The head points", "Press", "A 1920 × 1080 video becomes"],
        rows: [
          ["Left", "90° right", "1080 × 1920"],
          ["Right", "90° left", "1080 × 1920"],
          ["Down", "180°", "1920 × 1080"],
        ],
      },
      callout: "Our six-second sample at 1280 × 720 took 13 seconds to turn on a laptop, and went from 3.2 MB to 932 KB.",
    },
    {
      heading: "Turning is not mirroring",
      paragraphs: [
        "Left to right flips the picture like a mirror. Use it when a front camera saved you the wrong way round, so that writing on a shirt reads backwards. Use a turn for everything else, because mirroring makes every sign and number plate unreadable.",
        "You can choose both. The turn is made first and the mirror second.",
      ],
    },
    {
      heading: "Do this before anything else",
      paragraphs: [
        "Turn first, then crop, trim or add captions. A quarter turn swaps width and height, so a crop made on the sideways picture ends up in the wrong place. If the video is upright but has wide black bars, it does not need turning. Use Crop video to cut them away.",
      ],
    },
  ],
  faqs: [],
};
