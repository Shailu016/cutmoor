import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Compress an image to a target without guessing at quality",
  intro:
    "Target-size mode searches for a strong encode that fits your byte budget, reducing dimensions only when quality alone cannot get there. Quality mode gives you direct control instead. The best choice depends on whether the destination enforces a hard limit or simply needs a faster-loading image.",
  sections: [
    {
      heading: "Match the method to the upload rule",
      paragraphs: [
        "A form that rejects anything over 200 KB needs Target size. A website that feels slow but has no hard ceiling may be better served by Quality mode with a sensible long-edge cap. These methods solve different problems and can produce different dimensions from the same source.",
      ],
      table: {
        headers: ["Situation", "Method", "Starting choice", "Why"],
        rows: [
          ["Job portal or application photo limit", "Target size", "A preset just below the stated limit", "The byte ceiling is the requirement."],
          ["Photo for a website or email", "Quality", "80% with a 1280 or 1920 px cap", "Display size often saves more than a tiny quality change."],
          ["Screenshot with small text", "Quality", "PNG, or a high-quality lossy format after testing", "Text edges reveal artifacts quickly."],
          ["Transparent logo or UI asset", "Quality", "PNG or WebP where supported", "Transparency and flat shapes matter more than photo realism."],
          ["Large phone photo with no strict limit", "Quality", "Cap the long edge to the largest display size", "Avoid storing pixels the destination will never show."],
        ],
      },
    },
    {
      heading: "How target-size search works",
      paragraphs: [
        "Cutmoor applies the selected maximum dimension first, then encodes JPG or WebP at a high quality. If that fits, it is kept. If it is too large, the tool searches lower quality values and keeps the best fitting candidate. Only when no quality level fits does it reduce both dimensions in steps and try again.",
        "PNG is lossless, so there is no useful quality slider to search. If its lossless encode is too large at the current dimensions, the tool reduces those dimensions and tries again; it never crushes PNG quality to chase the number. The result note tells you when the output was reduced or when the requested size could not be reached.",
      ],
      table: {
        headers: ["Stage", "JPG or WebP", "PNG"],
        rows: [
          ["Initial sizing", "Fit inside Original, 2560, 1920, 1280, or 800 px.", "Same maximum-dimension choices."],
          ["First attempt", "Encode at 95% quality.", "Encode the fitted pixels losslessly."],
          ["If still too large", "Bounded search between 30% and 95% quality.", "Skip directly to dimension reduction."],
          ["Last resort", "Reduce dimensions in steps; return an honest above-target result if needed.", "Reduce dimensions in steps; return an honest above-target result if needed."],
          ["Result note", "Reports downscaling or an unreachable target.", "Explains that lossless pixels were not crushed to meet the number."],
        ],
      },
      callout:
        "A target is not a guarantee. Very small limits can require visible downscaling, and PNG may remain above the target. Read the final dimensions and byte size instead of assuming the request was met exactly.",
    },
    {
      heading: "Choose the output format before judging the result",
      paragraphs: [
        "Auto picks WebP when this browser can encode it from a canvas. Without WebP encoding, Auto picks PNG for an image with transparency and JPG otherwise. Auto does not mean “same as input”; it means the most suitable supported export format for the current file.",
        "JPG cannot store transparency, so transparent pixels are filled with white. PNG preserves transparency and is lossless for the decoded pixels. WebP supports both lossy photo compression and transparency when the browser can create it. Safari can display WebP but cannot encode it from a canvas in this workflow, so that option is disabled there.",
      ],
      table: {
        headers: ["Format", "Best for", "Quality behaviour", "Transparency"],
        rows: [
          ["Auto", "Letting the browser choose a practical export", "Follows the selected WebP, JPG, or PNG path", "Preserved only when the chosen format supports it."],
          ["JPG", "Photographs and broad compatibility", "Lossy; quality setting applies", "Not supported; empty pixels become white."],
          ["WebP", "Web photos that also need alpha", "Lossy; quality setting applies", "Supported when WebP encoding is available."],
          ["PNG", "Screenshots, diagrams, logos, and sharp edges", "Lossless; quality slider is ignored", "Supported."],
        ],
        caption: "PNG is lossless at export, but it cannot recover detail already lost in a compressed source.",
      },
    },
    {
      heading: "Use maximum dimension as a quality tool",
      paragraphs: [
        "The Maximum dimension control caps both width and height while preserving aspect ratio. Original keeps the decoded size unless the canvas safety cap requires a reduction. The other choices are 2560, 1920, 1280, and 800 pixels. A portrait and landscape image with the same long edge use the same cap.",
        "Downscaling removes pixels the destination does not need. That usually protects detail better than keeping a huge image and lowering quality until faces, text, and edges turn soft. Do not enlarge a small source; this control only caps dimensions and never adds detail.",
      ],
      bullets: [
        "Choose Original when the full decoded resolution is genuinely needed and the target allows it.",
        "Choose 1920 or 2560 for a large website image or screen display, subject to the actual layout.",
        "Choose 1280 for many email and content images where a smaller long edge is enough.",
        "Choose 800 for a compact thumbnail or a strict target that would otherwise force heavy quality loss.",
        "In Quality mode, use the 40–95 slider. Around 80 is a practical photo starting point; PNG ignores it.",
      ],
    },
    {
      heading: "A careful compression workflow",
      paragraphs: [
        "Judge the output at the size and in the player where it will be used. A photo can look perfect in the result panel but fail as a small application thumbnail, while a slightly softer image may be indistinguishable in an email.",
      ],
      bullets: [
        "1. Load the image and check its decoded dimensions, source format, transparency badge, and original byte size.",
        "2. Decide whether a hard byte target or a quality setting is the real requirement.",
        "3. For Target size, pick a preset or enter a custom value of at least 10 KB. For Quality, choose a percentage and remember that PNG ignores it.",
        "4. Select Auto only if you are comfortable with the displayed effective format; choose an explicit format when the destination requires one.",
        "5. Set a maximum dimension that matches the display. Leave it Original only when those pixels are needed.",
        "6. Compress and keep the tab active. Target-size mode may encode several times, so it takes longer than a single quality export.",
        "7. Compare Before and After, read any note about white transparency fill, rasterization, downscaling, or an unreachable target, and check the final byte size before downloading.",
      ],
    },
    {
      heading: "Special sources and browser limits",
      paragraphs: [
        "GIF input uses the first frame; animation is not preserved. SVG input is rasterized at the output size, so external vector editing is not retained. HEIC uses the system decoder where available or a lazily downloaded local decoder in Chrome, Edge, and Firefox; some HDR, Live Photo, and burst variants remain unsupported.",
        "The decoded source still needs browser memory even though exported canvas output is capped at 16.7 megapixels and 16,384 pixels on an edge. Very large photos can fail during decoding before that output cap helps. The file picker mentions roughly 50 MP on a desktop as a practical expectation, not a guaranteed limit for every device.",
      ],
      table: {
        headers: ["Source or limit", "What happens", "What to do"],
        rows: [
          ["Animated GIF", "Only the first frame is used.", "Use a tool that preserves animation if every frame matters."],
          ["SVG", "Converted to pixels at the output dimensions.", "Keep the original SVG for scalable editing."],
          ["HEIC or HEIF", "Native decode or a one-time local decoder download.", "On failure, export a JPEG from the phone's Photos app."],
          ["Very large decoded photo", "Memory use can exceed the device's available space.", "Try a smaller source or a desktop browser."],
          ["Output above the canvas cap", "Dimensions are reduced proportionally for safety.", "Read the reported output dimensions."],
        ],
      },
    },
    {
      heading: "Troubleshoot targets, formats, and transparency",
      paragraphs: [
        "The result panel reports the actual size, dimensions, format, and any caveat. If the output misses the target, change the dimension cap or format before lowering quality even further. If the format is wrong, fix that first; byte savings from the wrong file type are not useful.",
      ],
      table: {
        headers: ["Problem", "Reason", "Next step"],
        rows: [
          ["Output is still above target", "Quality and dimension reduction reached a practical floor.", "Choose a smaller cap, a different format, or a higher target."],
          ["PNG barely changed", "Lossless PNG has little quality compression to remove.", "Reduce dimensions or export a photo as JPG/WebP."],
          ["Transparent areas became white", "JPG has no alpha channel.", "Use PNG or supported WebP."],
          ["WebP is unavailable", "This browser cannot encode WebP from a canvas.", "Use Auto, JPG, or PNG."],
          ["Output dimensions are smaller than expected", "The selected cap, target search, or canvas limit reduced them.", "Check the result note and raise the cap if appropriate."],
          ["GIF or SVG lost expected behaviour", "GIF animation and SVG vectors are not retained.", "Process a still frame or keep the original format."],
          ["The compressed image looks larger", "A format change or re-encode can add bytes.", "Keep the original; try a smaller cap or a more suitable format."],
        ],
      },
      callout:
        "Canvas re-encoding creates a new image rather than copying the source metadata. Keep the original if you need its embedded profile or other metadata, and do not treat this tool as a substitute for reviewing privacy settings on the destination.",
    },
  ],
  faqs: [
    {
      question: "Will the output always be under the target size?",
      answer:
        "No. The tool makes a bounded search and can reduce dimensions, but an extreme target may still be unreachable. It returns the actual size and a note instead of pretending the target was met.",
    },
    {
      question: "When should I use Quality mode instead of Target size?",
      answer:
        "Use Quality mode when there is no hard byte limit and you want predictable control over compression. Target size is better for forms and uploads with a strict ceiling. Exam forms that also set a smallest size and exact pixels have their own tool, Photo and signature resizer.",
    },
    {
      question: "Why did the tool reduce the image dimensions?",
      answer:
        "In Target size mode, quality alone could not get under the limit, so the tool reduced the frame in steps. A maximum-dimension cap can also reduce it before encoding starts.",
    },
    {
      question: "What format does Auto choose?",
      answer:
        "Auto uses WebP when the browser can encode it. Without WebP encoding, it uses PNG for transparency and JPG for an opaque image. The current effective format is shown in the settings.",
    },
    {
      question: "Why does PNG ignore the quality slider?",
      answer:
        "PNG is lossless, so a quality percentage does not apply. To make PNG smaller, reduce its dimensions; to use lossy quality compression, choose JPG or WebP.",
    },
    {
      question: "Why can't I select WebP in Safari?",
      answer:
        "Safari can display WebP but cannot create it from a canvas in this workflow. Cutmoor feature-tests the encoder and disables the option rather than mislabelling a PNG.",
    },
    {
      question: "What happens to GIF, SVG, and HEIC inputs?",
      answer:
        "GIF uses its first frame, SVG is rasterized, and HEIC uses a native or downloaded local decoder. Animation, vector editability, and some HEIC variants are not preserved.",
    },
    {
      question: "Does compression remove metadata from the image?",
      answer:
        "The canvas re-encode creates a new image without copying the source's embedded metadata. The original stays untouched, so keep it when you need the original profile or metadata.",
    },
    {
      question: "Can a file already under the target be left unchanged?",
      answer:
        "Yes, in one specific Target size case: Auto is selected, the format already matches, the maximum dimension is Original, and the file fits. It is returned untouched; explicit formats or a size cap trigger a new encode.",
    },
  ],
};
