import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "Why GIFs are often so large",
      paragraphs: [
        "GIF stores an animation as a sequence of palette images, with each frame limited to 256 colours and only limited reuse between frames. H.264 video can describe changes between frames more efficiently and use full colour, so the same animation often occupies far fewer bytes as MP4.",
        "The saving is not a fixed ratio. Dimensions, frame count, frame rate, delay between frames, palette complexity, and how much of the picture moves all matter. A short animation with large unchanged areas behaves very differently from a long, noisy clip where every pixel changes.",
      ],
    },
    {
      heading: "When MP4 is the right swap",
      paragraphs: [
        "Convert when the destination accepts video and the GIF is too heavy to send or load comfortably. Check the current platform rules: support for GIF attachments, video uploads, and inline playback is not identical across apps and servers.",
      ],
      table: {
        headers: ["Where it goes", "Usually use", "Why"],
        rows: [
          ["Instagram, TikTok, or YouTube Shorts", "MP4", "A standard video delivery file"],
          ["WhatsApp, Telegram, or Discord", "MP4", "Smaller video attachment with broad player support"],
          ["A web page you control", "MP4", "Efficient delivery; configure looping and muting"],
          ["Email or an older chat tool", "GIF", "Some clients still display GIF more reliably"],
          ["A destination that specifically requires GIF", "GIF", "Keep the required format and compress it separately"],
        ],
        caption:
          "If the GIF must remain animated and transparent, MP4 is not a substitute: H.264 MP4 has no alpha channel.",
      },
    },
    {
      heading: "What Cutmoor does automatically",
      paragraphs: [
        "GIF to MP4 is deliberately simple. You choose a GIF and press Convert to MP4; there are no advanced encoder controls.",
      ],
      bullets: [
        "Video: H.264 in an MP4 container with faststart enabled.",
        "Dimensions: odd width or height is reduced to the nearest even size because the H.264 output uses 4:2:0 colour sampling.",
        "Colour and transparency: the GIF is converted to standard video colour. Transparent areas become black; alpha is not preserved.",
        "Audio: no audio track is added, because GIF has no sound.",
        "Timing: Cutmoor does not expose frame-rate, delay, duration, or loop controls. Compare the exported duration and motion with the source.",
        "Quality and size: fixed internal H.264 settings are used; there is no target-size, CRF, preset, or two-pass control in this tool.",
        "Editing: trimming, resizing, adding music, and baking in repeats are separate jobs.",
      ],
    },
    {
      heading: "Looping is a playback decision",
      paragraphs: [
        "The converted MP4 plays once as a file. Many websites loop short videos automatically, but that behavior belongs to the site or player, not to the MP4 itself. On a web page you control, use a video player's loop and muted options; muted playback is also the usual requirement for autoplay.",
        "If the downloaded file itself must repeat, run it through Loop video at /tools/loop-video after checking the first conversion. That creates another encoded generation and a longer file, so use it only when repeating the file is a real requirement. A clean loop point matters: a jump between the last and first frames remains visible after repetition.",
      ],
    },
    {
      heading: "Convert and check the result",
      paragraphs: [
        "Open GIF to MP4 at /tools/gif-to-mp4. The animation is decoded and encoded on your device, with no upload step.",
      ],
      bullets: [
        "1. Choose the .gif file and check that the preview shows the animation you intended.",
        "2. Press Convert to MP4 and keep the tab open until the result appears.",
        "3. Download the MP4 and compare its duration, dimensions, and motion with the GIF.",
        "4. Check transparent areas, fine lines, gradients, and the last frame. Those are common places for conversion differences to show.",
        "5. Test it in the actual app or player. Add looping at the destination when appropriate, rather than assuming every player repeats the file.",
        "6. Keep the GIF if you may need transparency or a destination that accepts only GIF.",
      ],
    },
    {
      heading: "Make the source smaller before converting when needed",
      paragraphs: [
        "A very long or high-resolution GIF can still produce a large MP4 and take a long time in a browser. If possible, shorten it, remove unnecessary frames, or reduce its dimensions in a GIF editor before conversion. Cutmoor's GIF to MP4 tool does not provide those edits.",
        "If the destination requires GIF instead, use Compress GIF at /tools/compress-gif. Its presets trade dimensions, frame rate, and palette size for a smaller animated GIF; that is a different workflow from making an MP4.",
      ],
    },
    {
      heading: "Compare your own measured results",
      paragraphs: [
        "In our own run on 14 December 2026, a 6.4 MB GIF at 720 × 405 with 72 frames became a 169 KB MP4, and a 275 KB GIF at 320 × 180 with 12 frames became 18 KB. Both were made from video. A flat cartoon or a screen recording with few colours is already small as a GIF, so expect less of a drop there.",
        "Avoid relying on a blanket claim such as a fixed number of times smaller. Record both byte counts, check that duration and motion survived, and test the result in the destination.",
      ],
      callout:
        "Use /benchmarks/ for the published methodology, then measure your own GIF and MP4. No single size ratio applies to every animation.",
    },
  ],
  faqs: [
    {
      question: "Is an MP4 always smaller than a GIF?",
      answer:
        "Usually, but not universally. A tiny GIF with few flat-colour frames may have very little to gain, while long or detailed animations often benefit substantially. Compare the actual files instead of assuming a fixed ratio.",
    },
    {
      question: "Does the MP4 have sound?",
      answer:
        "No. GIF has no audio, so Cutmoor creates a silent MP4. Add music later with a separate audio tool or editor if you have the rights to use it.",
    },
    {
      question: "Will transparency be preserved?",
      answer:
        "No. Transparent GIF pixels become black in the H.264 MP4. Keep the GIF or use a format and workflow that supports alpha if see-through areas matter.",
    },
    {
      question: "Does the MP4 loop automatically?",
      answer:
        "No. It plays once unless the site or player loops it. Use Loop video if repetition must be baked into the downloaded file, accepting the extra encode and larger duration.",
    },
    {
      question: "Can I turn the MP4 back into a GIF?",
      answer:
        "Yes, with Convert video at /tools/convert, but the GIF will again be limited to 256 colours and may be large. Keep the original GIF if you expect to need it.",
    },
    {
      question: "Can I resize or trim the GIF in the GIF to MP4 tool?",
      answer:
        "No. The tool converts the whole animation and only adjusts odd dimensions to even ones. Shorten or resize the source in a GIF editor first if needed.",
    },
  ],
};
