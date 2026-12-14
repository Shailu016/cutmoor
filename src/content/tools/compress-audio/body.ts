import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "How low can the bitrate go?",
  intro: "Bitrate is how much space each second of sound is allowed. Halve it and the file halves, whatever is in it. How it sounds depends on whether it is a voice or a band.",
  sections: [
    {
      heading: "Forty-six seconds of speech at five settings",
      paragraphs: ["The original was an 8.4 MB WAV file. We changed only the bitrate and format."],
      table: {
        headers: ["Setting", "File", "A one-hour recording"],
        rows: [
          ["MP3, 32 kbps", "181 KB", "14 MB"],
          ["MP3, 64 kbps", "361 KB", "27 MB"],
          ["MP3, 96 kbps", "541 KB", "41 MB"],
          ["MP3, 160 kbps", "902 KB", "69 MB"],
          ["OGG, 64 kbps", "181 KB", "Less than the number suggests"],
        ],
        caption: "OGG treats the number as a target. Our recording had long pauses, so it needed only half.",
      },
    },
    {
      heading: "Settings that work",
      paragraphs: [
        "Gmail and Outlook stop at around 20 to 25 MB for an attachment. An hour of speech passes at 48, and you can get there without it sounding bad.",
      ],
      bullets: [
        "Voice notes, meetings, lectures: 48 or 64 with Mono ticked.",
        "Podcasts with a music intro: 96, stereo.",
        "Music: do not go below 128. Cymbals and applause turn watery first.",
      ],
      callout: "Mono does not make the file smaller at the same bitrate. It spends all of the space on one channel instead of two, so a voice sounds clearer. Leave it off for music.",
    },
    {
      heading: "When the file does not shrink",
      paragraphs: [
        "Going from a 96 kbps file to 160 makes it bigger and no better. The page warns you when the setting is higher than what you started with.",
        "Phone voice memos are often stored at 64 or lower already. The remaining way to save space is to make the recording shorter: cut the ends in MP3 cutter, or take out the pauses with Remove silence, and then compress what is left.",
      ],
    },
  ],
  faqs: [],
};
