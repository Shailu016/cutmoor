import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "What WhatsApp actually does to a video",
      paragraphs: [
        "WhatsApp treats video in three different ways. If you attach a clip through the photo and video picker, the app re-encodes it before it leaves your phone. Use 64 MB as the conservative maximum baseline for chat video. WhatsApp's media help says faster connections default to 100 MB at 720p, while slower connections default to 64 MB at 480p; its longer-video help still describes 64 MB as the cross-platform maximum. Because those official pages do not line up perfectly, use 100 MB only when your app actually offers it.",
        "If you attach the same file as a document, WhatsApp sends the bytes unchanged. The recipient gets a file card they have to tap and download, but the quality is exactly what you exported. The document limit remains 2 GB, which is far more room than most people need.",
        "Status is its own format. A status clip can be up to 90 seconds and is processed for delivery. Vertical is assumed, so a horizontal clip may be cropped or padded. Plan the frame and check the in-app preview rather than assuming chat-video settings carry over.",
      ],
      table: {
        headers: ["Route", "Current official baseline", "What happens"],
        rows: [
          ["Photo and video picker", "64 MB maximum baseline; 100 MB default on faster connections", "Re-encoded; official help associates 480p with slower connections and 720p with faster ones"],
          ["Document attachment", "Up to 2 GB", "Sent as-is, no compression"],
          ["Status", "Up to 90 seconds per clip", "Processed for delivery and usually presented vertically"],
        ],
        caption:
          "WhatsApp Help Center checked 30 November 2026. App version, connection, platform, and account can change the limit shown.",
      },
    },
    {
      heading: "Choose a size before you choose a setting",
      paragraphs: [
        "Compression gets easier once you convert the limit into a bitrate. File size in megabytes is roughly total bitrate in megabits per second, times duration in seconds, divided by eight. Plan against 64 MB unless the app confirms the 100 MB faster-connection default. A 60 MB working budget leaves headroom under either ceiling.",
      ],
      bullets: [
        "15 seconds at 30 Mbps total: about 56 MB.",
        "30 seconds at 15 Mbps total: about 56 MB.",
        "60 seconds at 7.5 Mbps total: about 56 MB.",
        "120 seconds at 3.75 Mbps total: about 56 MB.",
      ],
      callout:
        "Audio counts toward the budget. At 128 kbps, a minute of audio is under 1 MB, which is worth spending. Cutting audio to 32 kbps saves space but makes voices sound like a drive-through speaker.",
    },
    {
      heading: "Settings that hold up",
      paragraphs: [
        "You do not need a complicated preset. These are practical editor-export choices, not controls exposed by Cutmoor's target-size compressor.",
      ],
      bullets: [
        "Resolution: 1280x720 for chat, 1920x1080 for documents and status sources. Never upscale a smaller source.",
        "Codec: H.264 in an MP4 container. High profile at level 4.0 plays on older phones. H.265 saves space, but some Android devices still struggle with it.",
        "Frame rate: 30 fps is a practical chat-delivery rate. If 60 fps matters, check the compressor output: Cutmoor's native route can cap to 30 fps automatically, while its FFmpeg fallback applies no frame-rate conversion filter.",
        "Rate control: CRF 23 to 26 for a single pass, or a two-pass target bitrate when you must hit a number in a desktop editor.",
        "Audio: AAC at 96 to 128 kbps, 48 kHz stereo. MP4 with faststart starts playing before the download finishes.",
      ],
    },
    {
      heading: "Step by step",
      paragraphs: [
        "Work in this order and you avoid the usual cycle of exporting, checking, and exporting again.",
      ],
      bullets: [
        "1. Trim first. Cut dead air and shaky intros before encoding. Every second you remove is bitrate you can spend on the seconds that remain.",
        "2. Decide the route. The chat picker means a 64 MB conservative ceiling, or 100 MB when the app offers the faster-connection default. A document means you can stay at 1080p with a higher bitrate.",
        "3. Set the frame size. 720p for chat, 1080p for documents. Keep the source aspect ratio unless you are deliberately reframing for status.",
        "4. Set the bitrate from the budget above. A 45-second chat clip at 10 Mbps total lands near 56 MB; a two-minute clip at 3.75 Mbps lands near 56 MB.",
        "5. Export a single H.264 MP4 with AAC audio. Avoid intermediate files and extra passes.",
        "6. Check the file size on disk, not the estimate in the export dialog.",
        "7. Send it. If quality matters, use the document button instead of the media picker.",
      ],
    },
    {
      heading: "Common mistakes",
      paragraphs: [
        "Most bad WhatsApp videos are not caused by the app alone. They were set up to fail before upload.",
      ],
      bullets: [
        "Uploading 4K and trusting the app. WhatsApp throws away most of those pixels, and the result is often softer than a clean 720p export.",
        "Compressing twice. Export, send, download, edit, send again, and each pass adds artifacts. Keep the original.",
        "Choosing HEVC because the file is smaller. The recipient's phone may not decode it, and WhatsApp may transcode it anyway.",
        "Forgetting rotation. Phone clips carry a rotation flag. Some encoders drop it and the video arrives sideways.",
        "Filling the frame with small text. Chat playback is tiny and sometimes cropped, so thin captions disappear.",
        "Sending a two-minute status. Status allows up to 90 seconds. Trim the clip before uploading instead of relying on the app to shorten it.",
      ],
    },
  ],
  faqs: [
    {
      question: "Why does my video look worse after WhatsApp compresses it?",
      answer:
        "WhatsApp re-encodes at a low bitrate. Starting from a clean 720p export gives the encoder less detail to damage than a sharp 4K master, which sounds backwards but holds in practice.",
    },
    {
      question: "What is the maximum file size for WhatsApp?",
      answer:
        "Use 64 MB as the conservative chat-video maximum. WhatsApp's media help lists a 100 MB default on faster connections, while another official page still calls 64 MB the cross-platform maximum, so follow the limit your app shows. Documents allow up to 2 GB, and Status clips can run up to 90 seconds.",
    },
    {
      question: "Does sending as a document really avoid compression?",
      answer:
        "Yes. WhatsApp stores and forwards the file as-is. The tradeoff is that the recipient sees a download card instead of an inline preview.",
    },
    {
      question: "Can I compress a video on my phone without installing an app?",
      answer:
        "Yes. Trim in Photos or Gallery, then use a browser-based compressor. Cutmoor does the encoding on your device, so the file is never uploaded.",
    },
  ],
};
