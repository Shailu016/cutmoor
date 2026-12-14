import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Choosing a speed that still looks natural",
  intro: "Speeding up hides waiting. Slowing down draws attention. Both have a point where the video stops looking deliberate and starts looking broken.",
  sections: [
    {
      heading: "What each speed does to a six-second clip",
      paragraphs: ["We ran our sample clip, six seconds at 1280 × 720 and 3.2 MB, through four speeds."],
      table: {
        headers: ["Speed", "New length", "File", "Typical use"],
        rows: [
          ["0.5×", "12 seconds", "2.0 MB", "Sport, pets, anything that happens too fast to see"],
          ["1.5×", "4 seconds", "637 KB", "Lessons, walkthroughs, long answers"],
          ["2×", "3 seconds", "644 KB", "Screen recordings, packing, cooking steps"],
          ["4×", "1.5 seconds", "381 KB", "Drives, sunsets, building something"],
        ],
        caption: "The picture size stays the same. Saving the clip again at normal speed gives about 690 KB, so only slow motion adds much.",
      },
    },
    {
      heading: "How slow is too slow",
      paragraphs: [
        "Slow motion shows the same pictures for longer. It does not invent new ones. At half speed, a video filmed at 30 pictures a second shows 15, which most people see as a slight stutter. At quarter speed it looks like a slide show.",
        "Film at 60 or 120 pictures a second if you plan to slow it down. On most phones this is the Slo-mo mode or a setting in the camera. A 120 clip at quarter speed still shows 30 a second and looks smooth.",
      ],
    },
    {
      heading: "Voices stay natural",
      paragraphs: ["The sound is stretched or squeezed without changing its pitch, so nobody turns into a chipmunk."],
      bullets: [
        "1.25 to 1.5 times suits lessons and meetings. People follow speech at that speed without effort.",
        "Above 2 times, words become hard to follow. Mute the clip and add music.",
        "Below 0.75 times, voices sound drawn out, even at the right pitch.",
        "To speed up only the dull part, cut it out with Trim video, change its speed, and join the pieces in Merge videos.",
      ],
    },
  ],
  faqs: [],
};
