import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Why the same animation is so much smaller as a video",
  intro: "GIF is a format from 1987 that stores every picture almost on its own. Video stores what changed. The gap between the two is larger than most people expect.",
  sections: [
    {
      heading: "Two GIFs, before and after",
      paragraphs: ["There is nothing to set on this page, so these are the results anyone would get from the same files."],
      table: {
        headers: ["GIF", "Before", "MP4", "Change"],
        rows: [
          ["720 × 405, 72 pictures, 6 seconds", "6.4 MB", "169 KB", "38 times smaller"],
          ["320 × 180, 12 pictures, 2 seconds", "275 KB", "18 KB", "15 times smaller"],
        ],
        caption: "Both GIFs were made from our sample clip. Flat cartoons and text gain less than footage does.",
      },
    },
    {
      heading: "Three things an MP4 does not do",
      paragraphs: ["The moving picture carries over, but a video file is not a GIF, and that shows in a few places."],
      bullets: [
        "It does not loop by itself. A website repeats it when the page tells it to, and most chat apps do, but a media player stops at the end. Loop video can write the repeats into the file.",
        "It has no see-through areas. The clear parts of a sticker turn black.",
        "It needs even sizes. A GIF 321 pixels wide becomes 320 wide, losing one column.",
      ],
    },
    {
      heading: "Putting it on your own website",
      paragraphs: [
        "Use a video tag with autoplay, loop, muted and playsinline. Browsers refuse to start a video by itself unless it is muted, and iPhones open it full screen without playsinline. Set up this way, visitors cannot tell it from a GIF, except that the page loads faster.",
        "Keep the GIF for places that accept nothing else, such as some email programs and older forums. If it has to stay a GIF but needs to be smaller, Compress GIF is the page you want.",
      ],
    },
  ],
  faqs: [],
};
