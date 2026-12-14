import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "What muting really removes",
  intro: "Turning the volume down in a player leaves the sound in the file, and anyone can turn it up again. This page writes a new video that contains no sound at all.",
  sections: [
    {
      heading: "Before and after",
      paragraphs: ["We ran two clips through the page and then looked inside the results."],
      table: {
        headers: ["Clip", "Before", "After", "Sound tracks left"],
        rows: [
          ["1280 × 720, 6 seconds", "3.2 MB", "799 KB", "None"],
          ["640 × 360, 4 seconds", "191 KB", "90 KB", "None"],
        ],
        caption: "Nearly all of the saving comes from saving the picture again. The sound in the first clip was only 93 KB of the 3.2 MB.",
      },
      callout: "There is no way back from the muted file. Keep the original if there is any chance you will want the sound.",
    },
    {
      heading: "Check the file before you post it",
      paragraphs: [
        "Muting is often about privacy or rights: a voice that should not be there, or music a platform would block. So check the file, not the volume button. Many players grey out the speaker when a video has no sound track, and VLC shows no Audio entry under Codec information.",
      ],
      bullets: [
        "A video with two sound tracks, such as a game recording with a separate microphone, loses both.",
        "Captions drawn into the picture stay. A separate caption track does not come across.",
        "Muting does not hide what is on screen. Captions, name badges and open messages can still give someone away.",
      ],
    },
    {
      heading: "If you only want part of it gone",
      paragraphs: [
        "This page works on the whole length. To silence one cough in the middle, cut the video into three with Trim video, mute the middle piece and put them back together with Merge videos.",
        "If the sound is worth keeping on its own, save it first with Extract audio. And if it is only too loud, Change video volume lowers it without removing it.",
      ],
    },
  ],
  faqs: [],
};
