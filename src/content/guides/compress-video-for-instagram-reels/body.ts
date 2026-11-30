import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "Plan for a vertical delivery copy",
      paragraphs: [
        "A Reel is viewed full-screen on a phone, so 9:16 at 1080 x 1920 is a practical delivery canvas. Instagram accepts other shapes and may adapt them, but starting with the intended frame avoids an unexpected crop or padded result.",
        "Instagram's current creation guidance says you can record and edit Reels up to 20 minutes. That is a feature ceiling, not a recommended length: shorter edits often hold attention better. Recording or editing eligibility does not guarantee that every upload path, account, or region will accept the full duration, so check the publishing flow.",
      ],
      table: {
        headers: ["Planning choice", "Practical target", "Why"],
        rows: [
          ["Aspect ratio", "9:16", "Fills a vertical screen"],
          ["Delivery size", "1080 x 1920", "Common full-HD vertical canvas"],
          ["Container and codecs", "MP4, H.264, AAC", "Broad compatibility"],
          ["Recording/editing duration", "Up to 20 minutes", "Official creation ceiling, not a recommendation; check upload eligibility"],
          ["Frame rate", "No manual conversion control", "The native compressor may cap to 30 fps under its long-video or low-bitrate rule"],
          ["File size", "Only reduce when needed", "Instagram does not require a universal master bitrate"],
        ],
        caption:
          "These are workflow recommendations, not a claim that Instagram requires one exact bitrate or file size.",
      },
    },
    {
      heading: "What Cutmoor does automatically",
      paragraphs: [
        "Cutmoor splits this job across separate tools. Trim handles one continuous Start/End range, Crop & resize handles the canvas, and Compress video handles file size. Each export is a new encode, so use only the steps your source needs.",
      ],
      bullets: [
        "Compression target: choose a percentage smaller or enter a size in MB. Cutmoor calculates the video bitrate from the target and duration.",
        "Compression resolution: the original, 1080p, 720p, or 480p is selected automatically, within the browser's encoding limits.",
        "Compression codecs: H.264 MP4 with AAC audio. Some compatible stereo AAC tracks are copied; other audio is re-encoded.",
        "Compression audio: the native video route uses 128 kbps, or 96 kbps for videos at least one hour long. The full FFmpeg video fallback uses 128 kbps.",
        "Compression frame rate: no manual selector. The native route caps output to 30 fps at 20 minutes or longer, or below 1,500 kbps planned video bitrate; otherwise it caps at 60 fps. The FFmpeg fallback applies no frame-rate conversion filter.",
        "Resize output: a chosen preset or custom even dimensions, with H.264 and AAC. The 9:16 preset is 1080 x 1920.",
        "Resize framing: centered crop to fill, or centered black-bar padding to keep the whole frame.",
        "Not exposed: CRF, preset, profile, level, keyframe interval, two-pass encoding, 30/60 fps selection, audio bitrate, loudness normalization, or HDR tone mapping.",
        "Not part of compression: trimming, cropping, caption placement, and reframing are not performed by the compressor.",
      ],
      callout:
        "A target size is a tool setting, not an Instagram requirement. Do not compress a sharp, upload-ready Reel just to reach a number from a generic export table.",
    },
    {
      heading: "Why the upload can look different",
      paragraphs: [
        "Instagram processes uploads for delivery. A master that is already blocky, noisy, or badly upscaled gives that process poor input, and the difference is easiest to see in gradients, shadows, fine text, and fast motion.",
        "File size alone does not predict quality. A static talking head and a fast dance clip can have very different needs at the same dimensions and duration. Start from the best source, avoid repeated exports, and compare the uploaded preview before assuming the original master was poor.",
      ],
    },
    {
      heading: "Choose crop or black bars deliberately",
      paragraphs: [
        "Cropping a 1920 x 1080 landscape frame to full-height 9:16 leaves about 608 pixels of width, which must then be enlarged to 1080. A 4K source has more pixels to spare and usually makes a sharper vertical crop. Upscaling cannot recreate detail that was never recorded.",
        "Cutmoor's crop is centered and static. If the subject is off-center or moves out of frame, use Pad with bars or reframe the shot in an editor before importing it. Blur padding and keyframed subject tracking are not available in the resize tool.",
      ],
    },
    {
      heading: "Keep text away from the interface",
      paragraphs: [
        "Social apps draw controls over the video. Exact positions vary by app version and device, so use generous margins and check the current preview rather than treating pixel counts as official specifications.",
      ],
      bullets: [
        "Keep important text away from the bottom band, where captions, account names, and action buttons appear.",
        "Keep faces, logos, and prices away from the lower-right edge.",
        "Leave breathing room above a face instead of cropping the forehead against the top edge.",
        "Preview a vertical export in Reels before publishing; an overlay in one platform may not match another.",
      ],
    },
    {
      heading: "Prepare a Reel step by step",
      paragraphs: [
        "Use the original camera file when possible. Every additional export can add generation loss.",
      ],
      bullets: [
        "1. Trim unwanted footage at /tools/trim if the Start/End range is all you need to remove.",
        "2. Open Crop & resize at /tools/resize and choose the 9:16 preset.",
        "3. Check the centered preview. Choose Crop to fill when the edges are expendable, or Pad with bars when the whole frame matters.",
        "4. Resize and download the MP4. This step re-encodes H.264 video and AAC audio.",
        "5. If that file still needs to be smaller for your workflow, open Compress video at /tools/compress and choose a percentage or target size.",
        "6. Let Cutmoor select resolution and bitrate, then compare the actual output size and picture with the previous file.",
        "7. Watch the final file on a phone, upload it once, and check the processed Reel before reposting.",
      ],
    },
    {
      heading: "Quality and reach",
      paragraphs: [
        "There is no export setting that prevents a platform from processing an upload. Clean framing, readable text, stable motion, and intelligible sound are more useful goals than chasing a universal bitrate. Avoid downloading a published Reel and uploading it again, because that stacks platform compression onto platform compression.",
      ],
    },
  ],
  faqs: [
    {
      question: "Does Instagram compress Reels?",
      answer:
        "Yes, uploads are processed for delivery. A clean source survives that step better, but no Cutmoor setting can prevent the platform from re-encoding it.",
    },
    {
      question: "What is the best file size for a Reel?",
      answer:
        "There is no universal requirement for every Reel. Duration, motion, resolution, and current upload rules all matter. Use Cutmoor's target-size control only when you actually need a smaller file.",
    },
    {
      question: "How long can an Instagram Reel be?",
      answer:
        "Instagram currently says Reels can be recorded and edited for up to 20 minutes. Treat that as a creation ceiling, not a recommendation or a guarantee for every upload path; much shorter edits are often better for holding attention.",
    },
    {
      question: "Will compression keep a 60 fps Reel at 60 fps?",
      answer:
        "Not always. The native compressor caps output to 30 fps when the source is at least 20 minutes long or planned video bitrate is below 1,500 kbps; otherwise its ceiling is 60 fps. The FFmpeg fallback does not apply a frame-rate conversion filter. Check the exported file when smooth motion matters.",
    },
    {
      question: "Can I choose CRF, two-pass, or a keyframe interval in Cutmoor?",
      answer:
        "No. Those are internal encoder concepts, not controls in Cutmoor's compression or resize interfaces. Choose a target size or output dimensions and check the result instead.",
    },
    {
      question: "Can Cutmoor make a 9:16 crop follow my subject?",
      answer:
        "No. The crop is centered and static, and there is no keyframed reframing or blur padding. Use Pad with bars or prepare the reframing in an editor first.",
    },
    {
      question: "Why is my Reel blurry after upload?",
      answer:
        "Common causes include an already-compressed source, aggressive size reduction, a horizontal crop enlarged from too few pixels, or re-uploading a downloaded Reel. Compare the local master with the processed version to identify the step that introduced the problem.",
    },
  ],
};
