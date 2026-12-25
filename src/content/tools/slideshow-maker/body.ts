import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Planning a photo video that does not drag",
  intro: "Thirty photos at five seconds each is two and a half minutes, and few people watch that long. Length is the first thing to decide.",
  sections: [
    {
      heading: "How long it will be",
      paragraphs: ["Multiply photos by seconds, then take off the fades, because two photos share the screen during each one.", "For a short loop of a few pictures without music, GIF maker is quicker."],
      table: {
        headers: ["Photos", "Seconds each", "Fade", "Total length"],
        rows: [
          ["10", "3", "Cut", "30 seconds"],
          ["10", "3", "0.5 seconds", "25.5 seconds"],
          ["20", "2", "0.5 seconds", "30.5 seconds"],
          ["30", "5", "1 second", "2 minutes 1 second"],
        ],
      },
      callout: "Three photos at 1080p took 34 seconds to turn into an 8-second video of 566 KB. At 720p the same video took 15 seconds. Use 720p to try things out and 1080p for the final one.",
    },
    {
      heading: "Show it all, or fill the frame",
      paragraphs: [
        "Show it all keeps every photo complete and puts black around any that has a different shape. Fill the frame has no black, but it cuts equally from both sides and always keeps the centre. A tall portrait in a wide video loses the top of the head.",
        "If your photos are a mix, pick the shape most of them have. Crop the rest to that shape in Crop image, where you choose what stays.",
      ],
    },
    {
      heading: "Adding music",
      paragraphs: [
        "The video ends when the music ends, if the music is shorter. A 15-second song under a 25-second slideshow gives you 15 seconds and leaves out the last photos.",
      ],
      bullets: [
        "Check the length of the song against the table before you start.",
        "If the song is too short, make the slideshow without music and add the song in Add music to video, where it can repeat.",
        "If it is too long, cut it and add a fade out in MP3 cutter so it does not stop in the middle of a line.",
        "Use music you are allowed to use. The libraries in YouTube Studio and Meta Business Suite are free for their own platforms.",
      ],
    },
  ],
  faqs: [],
};
