import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "What the four levels do to a real GIF",
  intro: "A GIF gets smaller in three ways: fewer pixels, fewer pictures per second and fewer colours. Each level turns all three down together.",
  sections: [
    {
      heading: "One GIF at every level",
      paragraphs: [
        "The original is 720 × 405, six seconds long and 6.4 MB. It was made from video, the hardest kind of GIF to shrink.",
      ],
      table: {
        headers: ["Level", "Width", "Speed", "Colours", "File we got"],
        rows: [
          ["Original", "720 px", "12 a second", "256", "6.4 MB"],
          ["Light", "640 px", "15 a second", "192", "4.3 MB"],
          ["Balanced", "480 px", "12 a second", "128", "2.0 MB"],
          ["Small", "320 px", "10 a second", "96", "716 KB"],
          ["Tiny", "240 px", "8 a second", "64", "295 KB"],
        ],
        caption: "Width never grows: a GIF that is already 200 pixels wide stays 200 at every level.",
      },
    },
    {
      heading: "Which level to try first",
      paragraphs: [
        "Start with Balanced. It cut our file to a third and still looks right in a chat or an article. Move down to Small when a site sets a limit of 1 MB, and keep Tiny for emoji and thumbnails.",
        "Colours are lost before sharpness is. Look at skies, skin and shadows, where 64 colours leave visible bands. Cartoons and screen recordings use few colours anyway and survive Tiny well.",
      ],
      callout: "Light can make a slow GIF bigger. If yours plays five pictures a second, Light raises that to fifteen by repeating pictures, and the repeats take space.",
    },
    {
      heading: "When a smaller GIF is the wrong goal",
      paragraphs: [
        "Ask whether it has to be a GIF at all. The same six seconds saved as an MP4 took 169 KB, less than Tiny, at the full 720 pixels and with all the colours. WhatsApp, [Discord](/guides/compress-video-for-discord), Slack, X and most websites take an MP4. Use a GIF for email, and for places that accept only pictures.",
      ],
    },
  ],
  faqs: [],
};
