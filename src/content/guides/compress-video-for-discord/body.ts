import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "Start with the server's current limit",
      paragraphs: [
        "Discord's current official baseline is 20 MB per file for non-Nitro users. The support page also says upload-limit experiments are running and selected users may be able to send larger files. Nitro plans have separate higher limits, so treat 20 MB as the conservative baseline rather than a promise about every account or server.",
        "Aim below the cap instead of encoding to the last byte. Container overhead and encoder variance can push an estimated target over, and the downloaded file's actual size is what matters. Older guides that quote 8 MB or 10 MB are out of date.",
      ],
      table: {
        headers: ["Account or route", "Current documented limit", "How to plan"],
        rows: [
          ["Non-Nitro", "20 MB", "Use this baseline and leave headroom."],
          ["Nitro Basic", "50 MB", "Check the current plan before choosing a target."],
          ["Nitro", "Up to 1 GB", "A plan benefit, not the free-user baseline."],
          ["Upload-limit experiment", "May be larger for selected users", "Do not rely on an experimental increase."],
        ],
        caption: "Discord support checked 30 November 2026. The upload dialog remains the final check.",
      },
    },
    {
      heading: "What Cutmoor does automatically",
      paragraphs: [
        "Compress video is a target-size tool, not an advanced encoder panel. You choose a percentage smaller or enter a target size in MB; Cutmoor estimates the video bitrate and selects a resolution that can carry it.",
      ],
      bullets: [
        "Output: H.264 video in MP4. The compressor does not offer HEVC, AV1, or a container-only copy.",
        "Resolution: the original, 1080p, 720p, or 480p, limited to lower resolutions your browser can encode. It is chosen automatically from the target.",
        "Video rate control: a single-pass bitrate target when a size is available, or an internal quality-based setting when it is not. CRF, preset, profile, keyframe interval, and two-pass controls are not exposed.",
        "Audio: the browser-native video route converts sound to AAC at 128 kbps, or 96 kbps for videos at least one hour long. The full FFmpeg video fallback uses 128 kbps. Compatible stereo AAC may be copied without re-encoding.",
        "Frame rate: there is no manual selector. The native route caps output to 30 fps when the video is at least 20 minutes long or the planned video bitrate is below 1,500 kbps; otherwise it caps output at 60 fps. The FFmpeg fallback applies no frame-rate conversion filter.",
        "Framing and trimming: these are separate tools. Compress video does not trim, crop, remove bars, or normalize loudness.",
      ],
      callout:
        "For the 20 MB non-Nitro baseline, try 18 MB and check the real result. The target guides the encoder; it is not a guarantee that every export lands under it.",
    },
    {
      heading: "Turn the 20 MB baseline into a bitrate budget",
      paragraphs: [
        "For background, 20 MB is roughly 160 megabits. Divide that by the clip length to get the total bitrate available for video, audio, and overhead. Longer clips have fewer bits for every frame, which is why a two-minute attachment needs a very different plan from a 15-second one.",
      ],
      table: {
        headers: ["Length", "Total budget", "Video after 128 kbps audio", "Cutmoor resolution step"],
        rows: [
          ["15 seconds", "About 10.7 Mbps", "About 10.6 Mbps", "Original or 1080p"],
          ["30 seconds", "About 5.3 Mbps", "About 5.2 Mbps", "1080p or 720p"],
          ["60 seconds", "About 2.7 Mbps", "About 2.5 Mbps", "720p"],
          ["120 seconds", "About 1.3 Mbps", "About 1.2 Mbps", "480p"],
          ["300 seconds", "About 530 kbps", "About 400 kbps", "480p, or split the clip"],
        ],
        caption:
          "Approximate decimal-bitrate math for a 20 MB ceiling. These are planning budgets, not manual Cutmoor settings or measured quality results.",
      },
    },
    {
      heading: "Spend the budget where it helps",
      paragraphs: [
        "At a fixed file size, duration, resolution, and motion all compete for the same bits. Small text and fast gameplay are usually the first things to soften.",
      ],
      bullets: [
        "Trim dead time first. Removing ten seconds from a short clip can matter more than another encoder tweak.",
        "Use 720p when detail would otherwise be smeared across too many pixels. Cutmoor may choose this automatically for a modest target.",
        "Remove black bars in a separate crop or resize job before compressing, but avoid unnecessary extra exports.",
        "Keep a high-quality original. Compressing a downloaded social copy compounds artifacts that are already present.",
        "If 60 fps matters, check the exported file: the native route may already have capped it under the long-video or low-bitrate rule. Use a separate editor only when you need deliberate frame-rate conversion.",
      ],
    },
    {
      heading: "Compress a Discord clip step by step",
      paragraphs: [
        "The simplest workflow uses the original file and only the operations it actually needs.",
      ],
      bullets: [
        "1. If the clip has dead air or an unwanted ending, trim it first at /tools/trim.",
        "2. Open Compress video at /tools/compress and choose the clip.",
        "3. Select a percentage-smaller option or enter 18 MB as a custom size with headroom under the 20 MB baseline. Use a larger target only when your account or upload dialog confirms it.",
        "4. Read the estimate: Cutmoor tells you which resolution it plans to use before encoding.",
        "5. Press Compress video, then check the actual output size in the result panel or file manager.",
        "6. If the file is still over the server limit, choose a slightly smaller target and rerun from the original rather than compressing the compressed copy again.",
        "7. Upload the downloaded MP4 and check Discord's inline preview as well as the attachment.",
      ],
    },
    {
      heading: "When the 20 MB baseline is the wrong fight",
      paragraphs: [
        "A long demo with small text, a five-minute gameplay capture, or footage with heavy motion may look poor under a 20 MB budget. Split it at a scene change, upload it to a video host and share a link, or use an account whose current upload dialog confirms a higher limit.",
        "Discord also creates its own playback version for the inline player. A clean attachment can still look softer in that preview, so judge the file and the preview separately.",
      ],
    },
  ],
  faqs: [
    {
      question: "Why can a video near 20 MB still fail to upload?",
      answer:
        "The stated limit is a ceiling, not a target. Container overhead, encoder variance, and different MB conventions can push a file over. Check the exact byte size, leave headroom, and confirm the limit shown for your account.",
    },
    {
      question: "Does Cutmoor let me set CRF or use two-pass encoding?",
      answer:
        "No. Choose a percentage or target size instead. Cutmoor selects bitrate and resolution automatically and does not expose CRF, preset, keyframe, or two-pass controls.",
    },
    {
      question: "Will Cutmoor reduce a 60 fps clip to 30 fps?",
      answer:
        "It can, automatically. The native route caps output to 30 fps for videos at least 20 minutes long or when planned video bitrate is below 1,500 kbps. Otherwise its ceiling is 60 fps. The FFmpeg fallback does not apply a frame-rate conversion filter, so inspect the result when 60 fps matters.",
    },
    {
      question: "What format works best for Discord?",
      answer:
        "H.264 video with AAC audio in MP4 is the usual compatibility choice, and it is what Cutmoor produces. Confirm the current server accepts the file before uploading.",
    },
    {
      question: "How can I send a long clip without crushing the quality?",
      answer:
        "Split it into shorter parts, share a link to a video host, or use an account with a confirmed higher upload limit. Forcing a long clip under 20 MB usually costs visible detail.",
    },
  ],
};
