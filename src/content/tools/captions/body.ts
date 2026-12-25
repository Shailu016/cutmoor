import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "SRT and VTT side by side",
  intro: "Both are plain text files holding the same three things: when a line appears, when it goes, and what it says. Only the punctuation differs, yet a player that wants one will refuse the other.",
  sections: [
    {
      heading: "The same caption in both formats",
      paragraphs: ["Open a caption file in Notepad or TextEdit and compare it with this."],
      table: {
        headers: ["Part", "SRT", "VTT"],
        rows: [
          ["First line", "The number 1", "The word WEBVTT"],
          ["Numbering", "Every caption is numbered", "Not needed"],
          ["Time", "00:00:01,250 with a comma", "00:00:01.250 with a dot"],
          ["Position and colour", "Not supported", "Supported"],
          ["Asked for by", "Premiere, DaVinci Resolve, most TVs, Facebook", "Web pages and HTML video players"],
        ],
        caption: "YouTube accepts both.",
      },
    },
    {
      heading: "Fixing captions that are early or late",
      paragraphs: [
        "When every caption is off by the same amount, shift the whole file. Find one clear line, note when it is spoken and when it appears, and enter the difference. A negative number moves the captions earlier.",
        "For example, an intro of 2.5 seconds was cut from the video, so everything now appears too late. Shift by -2.5 and a line at 00:00:05,000 moves to 00:00:02,500. A line that would start before zero starts at zero instead.",
      ],
      callout: "If the captions start right and drift further away as the video plays, a shift will not fix it. The file was made for a version with a different frame rate, and you need captions for your version.",
    },
    {
      heading: "Why a file is refused",
      paragraphs: ["Most problems come from the wrong direction or the wrong type of file."],
      bullets: [
        "You chose SRT to VTT, but the text already starts with WEBVTT. Pick the other direction.",
        "It is an ASS, SSA or SBV file. Those are different formats, and this page does not read them.",
        "Letters show up as odd symbols. é, ß and € from older Windows programs are read correctly, but old encodings for other alphabets are not: open the file in a text editor, save it as UTF-8 and try again.",
        "Going from VTT to SRT drops colours and positions, because SRT has no place to keep them.",
      ],
    },
  ],
  faqs: [],
};
