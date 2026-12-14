import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Joining recordings that do not match",
  intro: "A phone memo, a WAV from a recorder and the sound of a video can all go into one file. The differences between them decide how smooth the joins are.",
  sections: [
    {
      heading: "With and without a crossfade",
      paragraphs: ["We joined 46.1 seconds of speech and a 9-second tone and saved them as MP3 at 192."],
      table: {
        headers: ["Join", "Length", "File"],
        rows: [
          ["No crossfade", "55.1 seconds", "1.3 MB"],
          ["3-second crossfade", "52.1 seconds", "1.2 MB"],
        ],
        caption: "A crossfade overlaps the two files, so the result is shorter by the length of the overlap at every join.",
      },
    },
    {
      heading: "When to overlap",
      paragraphs: ["A crossfade lowers one file while it raises the next."],
      bullets: [
        "Speech after speech: no crossfade, or two people will talk at once for a moment.",
        "Song after song, or music under an ending: 3 to 5 seconds.",
        "Parts of one recording that was split: no crossfade, so nothing is lost.",
        "Every file has to be longer than the crossfade. A 4-second jingle cannot take a 5-second overlap.",
      ],
    },
    {
      heading: "Even out the volume first",
      paragraphs: [
        "All files are brought to the same technical format, 48 kHz stereo, so you do not need to convert anything beforehand. Loudness is not touched. If one guest is much quieter than the host, listeners will notice at once.",
        "Run the quiet file through Change volume first and use its Normalize option on every part. Then add them here, up to 20 files, and put them in order. The result is called joined, followed by the format you picked.",
      ],
      callout: "Files play one after another. To put music underneath a voice, use a video or sound editor; this page does not stack them.",
    },
  ],
  faqs: [],
};
