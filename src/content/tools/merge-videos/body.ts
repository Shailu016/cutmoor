import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Joining clips that were not filmed the same way",
  intro: "Clips from one phone in one afternoon join without a thought. Clips from two phones, a screen recorder and a chat app do not match, and something has to give.",
  sections: [
    {
      heading: "One size for everything",
      paragraphs: [
        "A video has one picture size from start to finish. Each clip is made to fit it, and any space left over is black.",
      ],
      table: {
        headers: ["Clips joined", "Size chosen", "Length", "File"],
        rows: [
          ["1280 × 720 and 640 × 360", "Match first clip", "10 seconds", "1.2 MB at 1280 × 720"],
          ["640 × 360, 480 × 360, 640 × 360", "Match first clip", "11 seconds", "438 KB at 640 × 360"],
          ["A MOV at 1280 × 720 and an MP4 at 640 × 360", "Match first clip", "8 seconds", "854 KB at 1280 × 720"],
        ],
        caption: "The joined length is simply the sum of the clips. The 10-second one took 23 seconds to make on a laptop.",
      },
      callout: "With Match first clip, the first clip sets the size for all of them. Put a small clip first and every later one is reduced to match it.",
    },
    {
      heading: "Mixing upright and wide clips",
      paragraphs: [
        "An upright phone clip in a wide video fills only the middle third, with black on both sides. That is fine for one short shot and tiring for a whole video.",
        "Decide where the result will be watched. For YouTube or a television, choose a wide size. For Reels and Shorts, choose Vertical 9:16 and use Resize for social on the wide clips first, so you decide which part of them stays in view.",
      ],
    },
    {
      heading: "Before you press Merge",
      paragraphs: ["Joining is the last step. It is much easier to fix a clip while it is still on its own."],
      bullets: [
        "Cut the shaky first and last second off every clip in Trim video. It makes more difference than any effect.",
        "Turn sideways clips upright in Rotate video. This page joins them as they are.",
        "Bring loud and quiet clips to about the same level in Change video volume.",
        "A clip without sound gets silence, so the sound of the next one still starts at the right time.",
        "Clips meet in a straight cut. For a fade at the beginning and end, run the result through Fade video.",
      ],
    },
  ],
  faqs: [],
};
