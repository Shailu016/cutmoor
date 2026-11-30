import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "Smaller files require a trade-off",
      paragraphs: [
        "Reducing a video's file size means removing data, shortening the video, changing its dimensions, or choosing a more efficient codec. A normal H.264 delivery file is lossy: some detail is always discarded when it is encoded again. The practical goal is a file that still looks sharp where people will watch it, not a promise of mathematically lossless compression.",
        "For background, a stream-copy remux can preserve encoded streams exactly when the codecs and target container are compatible. Cutmoor does not offer stream copy or a lossless video output. Its compressor produces a new H.264 MP4.",
      ],
    },
    {
      heading: "What Cutmoor does automatically",
      paragraphs: [
        "You choose how much smaller the video should be. Cutmoor inspects the local file and handles the encoder planning.",
      ],
      bullets: [
        "Target: select an offered percentage or enter a size in MB. The tool only offers reductions it estimates are reachable.",
        "Video bitrate: calculated from target size and duration, with room for overhead. A single-pass encode is used; two-pass is not offered.",
        "Resolution: chosen automatically from the original, 1080p, 720p, or 480p, within the browser's supported heights. Upscaling is not used to reach a target.",
        "Output: H.264 video in MP4. HEVC, AV1, FFV1, and lossless H.264 are not output options.",
        "Audio: the browser-native video route converts sound to AAC at 128 kbps, or 96 kbps for videos at least one hour long. The full FFmpeg video fallback uses 128 kbps. Compatible stereo AAC may be copied rather than re-encoded.",
        "Frame rate: there is no manual selector. The native route caps output to 30 fps when duration is at least 20 minutes or planned video bitrate is below 1,500 kbps; otherwise it caps at 60 fps. The FFmpeg fallback applies no frame-rate conversion filter.",
        "Not exposed: CRF, preset, profile, level, keyframe interval, manual frame-rate conversion, audio bitrate, channel layout, two-pass, or HDR tone mapping.",
        "Separate jobs: trimming, cropping, captioning, and audio cleanup are not performed by the compressor.",
      ],
      callout:
        "The percentage or MB value is a target, not a contract. Check the actual output size and picture before uploading or deleting the original.",
    },
    {
      heading: "Start with duration and destination",
      paragraphs: [
        "Bitrate is the number of bits used per second. As background math, file size is roughly bitrate multiplied by duration, divided by eight, plus audio and container overhead. A shorter clip needs fewer total bits to fit the same cap, so removing dead time is often the cleanest first step.",
        "Decide where the file is going before choosing a target. A messaging attachment has a hard ceiling; a local archive should usually keep the best source. Do not apply an aggressive messaging target to a master you intend to edit later.",
      ],
    },
    {
      heading: "Use the size controls step by step",
      paragraphs: [
        "Open Compress video at /tools/compress and choose the original file. Cutmoor reads its metadata and shows the reductions it believes are possible.",
      ],
      bullets: [
        "1. Trim first at /tools/trim if unwanted footage can be removed without another edit.",
        "2. Choose a percentage-smaller option for a general reduction, or enter the size required by the destination.",
        "3. Read the estimated resolution before starting. If it is lower than you want, use a larger target or shorten the clip.",
        "4. Press Compress video and wait for the MP4 to finish on your device.",
        "5. Compare the actual before-and-after sizes on the result card. If the result is still too large, rerun from the original with a slightly smaller target.",
        "6. Watch the downloaded file at normal size and listen on a phone speaker. Check motion, text, gradients, and sync.",
        "7. Keep the original until the compressed copy has been checked on the target device.",
      ],
    },
    {
      heading: "Which changes help, and which Cutmoor cannot make",
      paragraphs: [
        "Resolution, duration, codec, frame rate, and audio all affect size, but they are not equally available in this tool.",
      ],
      table: {
        headers: ["Lever", "What Cutmoor does", "Boundary"],
        rows: [
          ["Duration", "Leaves it unchanged", "Trim in a separate tool first"],
          ["Resolution", "Chooses original, 1080p, 720p, or 480p automatically", "No manual size field in Compress video"],
          ["Video bitrate", "Calculates it from the target", "No bitrate or CRF field"],
          ["Codec", "Writes H.264 MP4", "No HEVC, AV1, or lossless output"],
          ["Frame rate", "No manual selector; native route may cap to 30 fps under its long-video or low-bitrate rule", "FFmpeg fallback applies no fps filter; use an editor for deliberate conversion"],
          ["Audio", "Uses a fixed policy for AAC", "No bitrate, channel, or loudness controls"],
        ],
        caption:
          "If you need manual encoder settings, use a desktop editor. Those settings are not hidden elsewhere in Cutmoor's compressor.",
      },
    },
    {
      heading: "Avoid making the result worse",
      paragraphs: [
        "The best-looking smaller file usually comes from the best source and the fewest exports.",
      ],
      bullets: [
        "Do not upscale before compressing. More pixels do not add detail and can consume bits.",
        "Do not compress a downloaded social-media copy when the original is available.",
        "Do not run trim, resize, and compression unless each step is necessary; each export creates another generation.",
        "Do not expect a higher bitrate to repair artifacts or raise a low-quality source to master quality.",
        "Do not assume HDR colour will be mapped correctly. Cutmoor has no tone-mapping control, so check an HDR source on the intended display.",
        "Do not choose a preset by name alone. Compare the actual file size and the picture.",
      ],
    },
  ],
  faqs: [
    {
      question: "Can I compress a video with no quality loss?",
      answer:
        "Not with Cutmoor. Its compressor re-encodes H.264 video and normally AAC audio, which is lossy. Aim for a visually clean result at the intended viewing size and keep the original.",
    },
    {
      question: "Can I set CRF or use two-pass encoding?",
      answer:
        "No. Cutmoor uses a percentage or target-size control and chooses bitrate and resolution automatically. CRF, preset, keyframe, and two-pass settings are not exposed.",
    },
    {
      question: "Will compression keep a 60 fps source at 60 fps?",
      answer:
        "Not always. The native route caps output to 30 fps for videos at least 20 minutes long or below 1,500 kbps planned video bitrate; otherwise it caps at 60 fps. The FFmpeg fallback does not apply a frame-rate conversion filter, so check the result when frame rate matters.",
    },
    {
      question: "What happens if the sound cannot be converted?",
      answer:
        "On the native route, the job stops and offers Continue without sound instead of silently dropping audio. Choosing it explicitly omits the sound and retries the video; the option is not shown for unrelated failures, and the retry can still fail.",
    },
    {
      question: "Does lowering resolution always reduce file size?",
      answer:
        "Usually, but content and the selected bitrate still matter. Cutmoor may lower resolution for a target automatically; compare the real output rather than assuming a percentage saving.",
    },
    {
      question: "Can Cutmoor output HEVC or AV1?",
      answer:
        "No. Compression outputs H.264 MP4. HEVC and AV1 may be useful in other workflows, but they are not selectable codecs in this tool.",
    },
    {
      question: "Why did my compressed file get bigger?",
      answer:
        "The target may have been too large, the source may already be efficient, or the encoder may have needed more bits for the content. Check the original and output sizes and keep whichever better serves the destination.",
    },
    {
      question: "Why is the result slightly over my target?",
      answer:
        "Bitrate planning is an estimate and the file includes audio and container overhead. Aim below a hard upload limit, check the exact result, and try a slightly smaller target from the original if needed.",
    },
  ],
};
