import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Cutting a clean piece out of a recording",
  intro: "The tool keeps one stretch of sound and throws the rest away. Most of the skill lies in choosing where that stretch begins and ends.",
  sections: [
    {
      heading: "Cut in the gaps",
      paragraphs: [
        "Look at the waveform before you listen. Speech shows up as clumps with thin lines between them, and those thin lines are breaths and pauses. Put both handles in a thin line and the cut will not be heard.",
        "The handles move in steps of a tenth of a second on recordings up to ten minutes, and whole seconds on longer ones. For a precise cut in a long file, type the time instead: 42.5, 0:42.5 and 1:02:03.5 all work.",
      ],
      callout: "A click at the start of a clip means the cut landed in the middle of a sound. Add a one-second fade in, or move the start back a tenth of a second.",
    },
    {
      heading: "What to save it as",
      paragraphs: ["We saved the same 46 seconds of speech, an 8.4 MB WAV file, in two ways."],
      table: {
        headers: ["Saved as", "File", "Meaning"],
        rows: [
          ["MP3, 128 kbps", "722 KB", "Twelve times smaller. Fine for sharing."],
          ["FLAC", "835 KB", "Exactly the original sound, packed smaller."],
        ],
        caption: "A computer-read voice with silent pauses. FLAC gains much less on music or noisy rooms.",
      },
    },
    {
      heading: "Ringtones, adverts and other common jobs",
      paragraphs: ["One pass keeps one piece, so a few jobs need a second step."],
      bullets: [
        "Ringtone: keep 20 to 30 seconds, with a 1-second fade in and a 3-second fade out. iPhones need [a further step](/guides/make-a-ringtone-from-a-song) in GarageBand or iTunes.",
        "Cutting something out of the middle: save the part before it, save the part after it, then put them together in Join audio.",
        "Removing every long pause: do not do it by hand. Remove silence finds them for you.",
        "Cover pictures are left out of the saved file.",
      ],
    },
  ],
  faqs: [],
};
