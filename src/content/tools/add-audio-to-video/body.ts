import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Putting music under a video, or instead of its sound",
  intro: "The choice between Replace and Mix decides almost everything. Replace drops the original sound. Mix keeps it and puts the new one underneath.",
  sections: [
    {
      heading: "Volumes that work",
      paragraphs: [
        "Only the new sound has a volume slider. The sound already in the video stays at its own level, so set the music around it.",
      ],
      table: {
        headers: ["What you are making", "Choose", "New sound volume"],
        rows: [
          ["Music over a scenic clip", "Replace it", "100%"],
          ["Quiet music under someone talking", "Mix both", "10 to 20%"],
          ["Music with some street noise behind it", "Mix both", "60 to 80%"],
          ["A voice-over you recorded separately", "Replace it", "100%, or up to 150% if it is quiet"],
        ],
        caption: "Starting points to adjust by ear. Check the result with headphones and on a phone speaker.",
      },
      callout: "If you can follow the music, it is too loud for speech. Most people set it twice as high as they should on the first try.",
    },
    {
      heading: "When the lengths do not match",
      paragraphs: [
        "The video always keeps its length. A longer song is cut off at the end of the video. A shorter one starts again from the beginning when Repeat is ticked, or leaves silence when it is not. To make the video fit the song instead, use Change video speed first.",
        "We put a 9-second track under our 6-second sample. Replace and Mix both gave a video of exactly 6 seconds, and each took about 13 seconds to make.",
      ],
    },
    {
      heading: "Small problems and their fixes",
      paragraphs: ["The sound always starts at the first moment of the video and stops at the last one."],
      bullets: [
        "The music stops suddenly: run the result through Fade video in or out, which fades the sound as well as the picture.",
        "The music should start later: add silence at the front of it in an audio editor, or split the video and add it to the second part.",
        "The best part of the song comes late: cut it out in MP3 cutter first.",
        "The post was blocked for copyright: platforms recognise commercial songs even when they are quiet. Use a track with a licence that covers your use.",
      ],
    },
  ],
  faqs: [],
};
