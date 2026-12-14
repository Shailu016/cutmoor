import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Getting a sharp still out of a moving picture",
  intro: "A video is thousands of photos, and most of them are slightly blurred. Finding the good one is the job. Saving it is the easy part.",
  sections: [
    {
      heading: "Find the moment, then step around it",
      paragraphs: [
        "Play the clip and look for a point where the movement pauses: the top of a jump, the end of a wave, the second after a smile. Type that time in. Plain seconds such as 3.5 work, and so does 1:23.5.",
        "One second of video holds 24 to 60 pictures. If the first try is blurred, change the time by a tenth of a second and save again. Moving from 0:03.5 to 0:03.6 is often all it takes.",
      ],
      callout: "The time has to be inside the clip. Ask for 0:45 in a 30-second video and there is no picture to save.",
    },
    {
      heading: "PNG or JPG",
      paragraphs: [
        "We saved the same moment from a 30-second 1080p video both ways. The still always has the full size of the video.",
      ],
      table: {
        headers: ["Format", "Pixels", "File", "Choose it when"],
        rows: [
          ["PNG", "1920 × 1080", "1.2 MB", "You will edit it, add text to it, or need every detail"],
          ["JPG", "1920 × 1080", "114 KB", "It is going straight into a post, a message or a page"],
        ],
      },
    },
    {
      heading: "What you can print or post",
      paragraphs: ["A still cannot be sharper than the video it came from."],
      bullets: [
        "1080p gives about two megapixels: good for a screen, a thumbnail or a 15 cm print.",
        "4K gives about eight megapixels, enough for A4. If you know you will want stills, film in 4K.",
        "For a YouTube thumbnail, put the still into Resize image and pick the 1280 × 720 preset, which also keeps the file under YouTube's limit.",
        "To save many pictures at once, such as one every second, use Video to frames.",
      ],
    },
  ],
  faqs: [],
};
