import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "What a 9:16 crop actually costs",
      paragraphs: [
        "A 1080 x 1920 frame is nine units wide for every sixteen units of height. A 1920 x 1080 landscape source has the opposite shape, so filling the vertical frame means removing the sides and enlarging what remains.",
        "At full source height, a 1920 x 1080 frame yields a crop about 608 pixels wide. Enlarging that to 1080 pixels makes the result softer. A 3840 x 2160 source yields a crop about 1215 pixels wide, which can be reduced to 1080 x 1920 without upscaling. If you know you will crop horizontal footage, a higher-resolution original gives you more room.",
      ],
      table: {
        headers: ["Source", "Full-height 9:16 crop", "Result at 1080 x 1920"],
        rows: [
          ["1920 x 1080", "About 608 x 1080", "Enlarged; expect less detail"],
          ["2560 x 1440", "810 x 1440", "Enlarged; some softening"],
          ["3840 x 2160", "About 1215 x 2160", "Reduced; more detail retained"],
        ],
        caption:
          "Geometry only. The exported picture is also re-encoded, so pixel count is not the only source of visible change.",
      },
    },
    {
      heading: "What Cutmoor does automatically",
      paragraphs: [
        "Crop & resize offers fixed presets for 9:16, 1:1, 4:5, and 16:9, plus a custom even-sized frame. The 9:16 preset is 1080 x 1920. After you choose the frame, the tool scales and positions the source for you.",
      ],
      bullets: [
        "Crop to fill: scales until the source covers the output, then removes equal amounts from opposite edges to make a centered crop.",
        "Pad with bars: scales the whole source to fit and centers it on a black background.",
        "Pixel shape: square pixels are set automatically.",
        "Encoding: H.264 video and AAC audio in MP4, using fixed internal quality and audio settings.",
        "Not exposed: crop x/y offsets, animated crop keyframes, subject tracking, blur padding, padding colour, frame rate, bitrate, CRF, preset, or two-pass controls.",
      ],
      callout:
        "Cutmoor cannot move an off-center crop after the fact. Check the live preview first; if the subject is not centered, use black-bar padding or reframe the source elsewhere.",
    },
    {
      heading: "Center crop versus black-bar padding",
      paragraphs: [
        "Crop to fill is the better choice when one subject is already near the center and the sides contain nothing important. It uses the whole vertical canvas, but anything outside the centered window is lost.",
        "Pad with bars is safer for a screen recording, a wide shot, or text near either edge. The complete picture remains visible inside a smaller area. Cutmoor pads with black, not a blurred copy of the video.",
      ],
      table: {
        headers: ["Approach", "What Cutmoor keeps", "Best for", "Cost"],
        rows: [
          ["Centered crop", "The middle of the source", "One centered subject", "Loses both sides and may upscale"],
          ["Black-bar padding", "The whole source", "Tutorials and wide compositions", "Smaller picture area"],
          ["Blur padding", "Not available in Cutmoor", "A style choice in other editors", "Requires another editor"],
          ["Keyframed reframing", "Not available in Cutmoor", "A moving subject", "Requires another editor"],
        ],
      },
    },
    {
      heading: "Keep text inside the safe zone",
      paragraphs: [
        "Vertical platforms draw controls over the video. The values below are rough design margins for a 1080 x 1920 frame, not official fixed measurements. App versions and device sizes change the overlays.",
      ],
      table: {
        headers: ["Platform", "Clear top", "Clear bottom", "Right margin"],
        rows: [
          ["TikTok", "About 150 px", "About 320 px", "About 120 px"],
          ["Reels", "About 250 px", "About 400 px", "About 120 px"],
          ["Shorts", "About 150 px", "About 300 px", "About 120 px"],
        ],
        caption: "Check the current app preview before a paid campaign or an important post.",
      },
    },
    {
      heading: "The filter, explained in plain English",
      paragraphs: [
        "Under the hood, Cutmoor scales to cover the requested frame and then crops the overflow: scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920. Omitting x and y positions centers the crop. setsar=1 marks the pixels as square.",
        "For black-bar padding, the order is scale to fit, then pad: scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=black. These commands explain the behavior; they are not fields you enter in the Cutmoor interface.",
      ],
    },
    {
      heading: "Crop to 9:16 step by step",
      paragraphs: [
        "The goal is a checked vertical export, not a series of unnecessary quality-loss generations.",
      ],
      bullets: [
        "1. Open Crop & resize at /tools/resize and choose the video.",
        "2. Select the 9:16 preset. The preview uses a 1080 x 1920 frame.",
        "3. Check whether the centered crop keeps the subject. Switch to Pad with bars if losing the sides would remove important information.",
        "4. Check captions, logos, and faces against the safe-zone guidance.",
        "5. Press Resize to 1080 x 1920 and download the MP4.",
        "6. Play the result on a phone and preview it in the target app before uploading.",
      ],
    },
    {
      heading: "Platform differences",
      paragraphs: [
        "Reels, Shorts, and TikTok all use vertical video, but their interface overlays and current duration rules differ. The same 9:16 file can be reused, but caption placement and the chosen thumbnail should be checked in each app. Cutmoor does not add platform overlays or choose a cover frame.",
      ],
    },
  ],
  faqs: [
    {
      question: "Can I crop to 9:16 without losing quality?",
      answer:
        "Not with Cutmoor's resize tool: it re-encodes the output. A high-resolution source can keep more detail when cropped and reduced, while a 1080p landscape source must be enlarged after the sides are removed.",
    },
    {
      question: "Can I move the crop away from the center?",
      answer:
        "No. Crop to fill is centered, with no x/y control or keyframed reframing. Use Pad with bars or prepare a repositioned crop in another editor.",
    },
    {
      question: "Does Cutmoor offer blur padding?",
      answer:
        "No. Padding uses a black background and keeps the whole source visible. Blur padding requires a different editor.",
    },
    {
      question: "Does cropping change the duration or audio?",
      answer:
        "The crop and pad filters do not intentionally retime the clip. However, Cutmoor writes a new MP4 with H.264 video and AAC audio, so the streams are re-encoded and you should still check sync.",
    },
    {
      question: "What about 4:5 or 1:1?",
      answer:
        "Both are available presets for feed posts. Use 9:16 when the goal is a full-screen Reel, Short, or TikTok rather than a padded vertical display.",
    },
  ],
};
