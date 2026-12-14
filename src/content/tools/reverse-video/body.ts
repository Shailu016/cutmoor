import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "What looks good backwards",
  intro: "Reversing is simple to do and easy to waste. It works when something falls, spills, breaks or lands, and does very little for a person walking.",
  sections: [
    {
      heading: "Clips worth trying",
      paragraphs: ["The best subjects have one clear movement that cannot happen the other way round."],
      bullets: [
        "Water, paint or powder poured into a glass.",
        "Paper torn or crumpled, which then repairs itself.",
        "Someone jumping off a wall or into a pool.",
        "A drawing rubbed out, which then draws itself.",
        "Plain backgrounds help. A crowd or a road with cars gives the trick away at once.",
      ],
    },
    {
      heading: "What we measured",
      paragraphs: [
        "The last picture has to be read first, so the whole clip is worked through in pieces from the end. Shorter clips are much quicker.",
      ],
      table: {
        headers: ["Clip", "Before", "After", "Length"],
        rows: [
          ["1280 × 720, 24 pictures a second", "3.2 MB", "3.7 MB", "6 seconds"],
          ["640 × 360, 30 pictures a second", "191 KB", "320 KB", "4 seconds"],
        ],
        caption: "Run in Chrome. The file can grow, because the new one is saved at a slightly higher quality setting than the source to avoid visible loss.",
      },
    },
    {
      heading: "The sound goes backwards too",
      paragraphs: [
        "Reversed speech sounds like an unknown language. That can be funny once, but it usually spoils the clip. Run the result through Mute video and give it music in Add music to video.",
        "For the popular there-and-back loop, keep your original, reverse a copy, and join the two in Merge videos. It ends exactly where it began, so it repeats without a jump.",
      ],
      callout: "Cut the clip to the few seconds you need in Trim video first. Clips over five minutes take long enough that a phone may stop the page.",
    },
  ],
  faqs: [],
};
