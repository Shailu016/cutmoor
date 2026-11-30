import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Crop and resize video without stretching the picture",
  intro:
    "Changing the frame is a composition decision before it is a size decision. Crop removes the overflowing edges and keeps the centre; pad keeps the whole source inside a new frame with black bars. Neither mode invents detail or lets you drag the crop area, so choose the fit that protects the subject.",
  sections: [
    {
      heading: "Pick the output frame from the destination",
      paragraphs: [
        "The presets are exact export dimensions, not suggestions that the platform will accept only one size. They cover the most common feed shapes. A custom frame is useful for a player, presentation, or embed with a fixed box; check that destination's requirements before entering numbers.",
      ],
      table: {
        headers: ["Preset", "Output pixels", "Typical use", "Composition to watch"],
        rows: [
          ["9:16", "1080 × 1920", "Reels, Shorts, TikTok", "A horizontal source loses both sides under Crop."],
          ["1:1", "1080 × 1080", "Square feed post", "Wide subjects may not fit the centre."],
          ["4:5", "1080 × 1350", "Portrait feed post", "Less tall than 9:16, with more width."],
          ["16:9", "1920 × 1080", "Landscape video and YouTube", "A portrait source gets large bars under Pad."],
          ["Custom", "16–3840 per dimension", "A fixed player or project frame", "Use even width and height for H.264."],
        ],
        caption: "Custom fields accept values from 16 to 3840, but the encoder still needs a supported even geometry.",
      },
    },
    {
      heading: "Crop to fill versus pad with bars",
      paragraphs: [
        "Crop scales the source until it covers the entire output frame, then removes the overflow equally from the centre. Nothing is stretched. A 1920 × 1080 landscape clip moved to 1080 × 1920 must give up a large amount of its left and right sides, so an off-centre speaker can disappear.",
        "Pad scales the source until it fits inside the output frame, centres it, and fills the remaining area with black. The whole image survives, but the visible picture is smaller and the bars become part of the exported video. The padding colour is fixed; there is no background image or blur-fill option.",
      ],
      table: {
        headers: ["Choose Crop when…", "Choose Pad when…"],
        rows: [
          ["The main subject is already near the centre.", "Every edge contains useful information."],
          ["You want a full-bleed vertical feed video.", "The clip is a screen recording, diagram, or wide shot."],
          ["Losing the sides does not change the meaning.", "Preserving context matters more than filling the frame."],
          ["The preview shows a balanced composition.", "You accept smaller source pixels and black bars."],
        ],
      },
      callout:
        "The preview uses one sample frame from the video. A subject may move outside the centre crop later, so play the exported clip from start to finish before publishing.",
    },
    {
      heading: "How the preview maps to the export",
      paragraphs: [
        "The live preview decodes a frame from the selected file and draws it using the same cover-or-contain geometry as the export. It is a framing guide, not a full playback preview. If the sample frame is dark, blank, or unrepresentative, the final video can still be framed correctly.",
        "Both modes set the output pixel aspect ratio to 1:1. That prevents a player from stretching the new frame to compensate for unusual sample-aspect metadata in the source. The duration and playback speed are not intentionally changed; this tool applies a picture filter and re-encodes the selected file.",
      ],
      bullets: [
        "Crop: scale to cover, centre-crop to the exact width and height, then export.",
        "Pad: scale to fit, centre the picture on black, then export to the exact width and height.",
        "The source dimensions shown beside the controls help you spot heavy downscaling or upscaling before you run the job.",
      ],
    },
    {
      heading: "A careful resize workflow",
      paragraphs: [
        "Resize after the edit is otherwise finished, because changing the frame affects every later caption, logo, or crop decision. If the final upload also has a strict byte limit, make the frame change first and use the resized result as the source for a final compression pass, accepting that this adds another encode.",
      ],
      bullets: [
        "1. Load the highest-quality version of the clip and check the displayed source dimensions.",
        "2. Choose the destination preset, or select Custom and enter an even width and height.",
        "3. Start with Crop for a centred talking head. Switch to Pad if the subject, text, or action near the edges matters.",
        "4. Inspect the preview for cut-off faces, cropped captions, and the amount of black bar area.",
        "5. Run the resize and keep the tab active while FFmpeg encodes the new frame.",
        "6. Watch the complete result, not only the preview frame. Check faces, screen text, the first and last frames, and sound before downloading.",
      ],
    },
    {
      heading: "What the export keeps and what it changes",
      paragraphs: [
        "The output is an MP4 with H.264 video and AAC audio. Cutmoor uses a fixed CRF 22 video setting, a veryfast encoding preset, 160 kbps AAC, and fast-start MP4 layout. There are no bitrate, quality, frame-rate, or audio-bitrate controls on this page.",
        "Because the picture is scaled and re-encoded, resizing can soften detail. Downscaling usually produces a clean smaller frame; enlarging a low-resolution source only interpolates pixels and can look soft. A larger output frame can also produce a larger file, so resizing is not a substitute for Compress video when bytes are the problem.",
      ],
      table: {
        headers: ["Property", "After Crop & resize"],
        rows: [
          ["Frame dimensions", "Exactly the selected preset or custom width × height."],
          ["Fit", "Centre crop to fill, or centred picture with black padding."],
          ["Pixel aspect", "Square pixels (1:1)."],
          ["Video", "H.264 in MP4, re-encoded at CRF 22."],
          ["Sound", "AAC at 160 kbps when the source has a supported audio track."],
          ["Duration and speed", "No trim or speed filter is applied."],
        ],
      },
    },
    {
      heading: "Fix common framing and export problems",
      paragraphs: [
        "Most disappointing results come from a mismatch between the source composition and the chosen fit, not from the preset itself. Changing the fit is usually the first thing to try; changing the output dimensions is the second.",
      ],
      table: {
        headers: ["Problem", "Cause", "What to do"],
        rows: [
          ["A face or sign is cut off", "Centre crop removed the edge where it sits.", "Use Pad, choose a less severe aspect ratio, or reframe the source in an editor."],
          ["The picture has large black bars", "Pad preserves a source with a very different shape.", "Use Crop if the edges are expendable, or choose a closer aspect ratio."],
          ["The output looks soft", "The source was small, enlarged, or already compressed.", "Start from a higher-resolution original and avoid repeated exports."],
          ["A custom size fails", "Odd dimensions or another encoder-unsupported geometry.", "Use even dimensions and retry; stay within 16–3840 per field."],
          ["The file is too large for upload", "Output pixels and encoding settings determine size.", "Run Compress video on the resized result with a target below the limit."],
          ["The preview looks wrong but the export is fine", "One sample frame was blank or unrepresentative.", "Judge the full exported clip instead of the preview alone."],
        ],
      },
      callout:
        "There is no draggable crop box, zoom control, pad colour picker, or safe-zone overlay in this tool. If the composition needs precise repositioning, prepare that framing in a video editor first.",
    },
  ],
  faqs: [
    {
      question: "Can I move the crop area away from the centre?",
      answer:
        "No. Crop always keeps the centre of the source. If the important subject is near an edge, use Pad to keep the whole frame or reframe the footage in an editor before resizing.",
    },
    {
      question: "Can I change the colour of the padding?",
      answer:
        "No. Pad with bars always uses black. The tool does not offer a colour picker, blurred background, or image fill for the unused area.",
    },
    {
      question: "Will resizing always make the file smaller?",
      answer:
        "No. A larger output frame needs more data, and the source is re-encoded at fixed settings. Use Compress video afterward if the destination has a file-size limit.",
    },
    {
      question: "Does resizing change the video's duration or speed?",
      answer:
        "No trim, speed, or frame-rate filter is applied. The tool changes the picture dimensions and fit, then re-encodes the clip with its original timing.",
    },
    {
      question: "Does the resized video keep its sound?",
      answer:
        "A supported audio track is re-encoded to AAC at 160 kbps. A source without audio produces a video without audio; there is no option to add music here.",
    },
    {
      question: "Why does the preview not represent the whole video?",
      answer:
        "The preview decodes one sample frame to show the crop geometry. People and objects can move later, so always check the complete exported clip for framing changes.",
    },
    {
      question: "Can I use this tool to resize a photo?",
      answer:
        "No. This page accepts video files. Use Resize image for photos, screenshots, and graphics; it has image-specific presets, formats, and transparency controls.",
    },
    {
      question: "Why is my custom-width video not supported?",
      answer:
        "H.264 output needs a supported geometry, and odd dimensions are a common failure. Enter even width and height values within the 16–3840 field limits.",
    },
  ],
};
