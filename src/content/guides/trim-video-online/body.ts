import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "What Cutmoor's trim tool does",
      paragraphs: [
        "Cutmoor keeps one continuous section of a video: everything from Start up to End, and discards the material outside that range. It then decodes and re-encodes that range as an MP4 with H.264 video and AAC audio. The cut does not snap back to the nearest keyframe, which makes the tool useful when the first frame of a short clip matters.",
        "This is not a middle-cut editor. To remove a section from the middle, export the footage before and after it as two clips, then join those clips in an editor. Cutmoor also does not resize the picture or expose codec, bitrate, preset, or frame-rate controls in the trim tool.",
      ],
      callout:
        "Cutmoor always re-encodes a trim. Stream copy is not offered, so do not expect a bit-for-bit copy or the speed of a remux.",
    },
    {
      heading: "Set the Start and End fields",
      paragraphs: [
        "Choose a video first. Cutmoor reads its duration, fills Start with 0:00 and End with the full duration, and shows a Keeping preview as you edit the range. End must be later than Start.",
        "Both fields accept seconds, minutes and seconds, or hours, minutes and seconds. Decimals are allowed. For example, 83, 1:23, and 01:02:03.5 are valid timecodes. Clear End to keep everything from Start to the end of the file.",
      ],
      bullets: [
        "To remove an introduction, set Start to the first frame you want to keep. Leave End blank to keep the rest, or enter a later End boundary.",
        "To remove an ending, leave Start at 0:00 (or at the first frame you want to keep) and set End to the first frame you want to exclude.",
        "To keep only the middle, enter both boundaries. The result is still one continuous clip.",
        "Use a player's timecode as a guide, then check the export: players and containers can report slightly different durations.",
      ],
    },
    {
      heading: "Trim, download, and check the edges",
      paragraphs: [
        "Press Trim video and keep the tab open while the selected range is encoded on your device. When the job finishes, download the MP4 from the result panel. Processing takes longer than a stream copy because every exported frame is encoded again.",
      ],
      bullets: [
        "Play the first and last two seconds. Check for a missing word, a black flash, or an abrupt cut.",
        "Compare the exported duration with End minus Start. Small differences can come from frame boundaries and container timing.",
        "Check that speech still matches the picture, especially with variable-frame-rate phone footage.",
        "Check orientation on a second player. Rotation metadata can be handled differently by different workflows.",
        "Keep the original until the downloaded clip has passed these checks.",
      ],
    },
    {
      heading: "Why re-encoding avoids a keyframe snap",
      paragraphs: [
        "For background, compressed video stores occasional keyframes and predicted frames between them. A stream-copy cut can only begin at a keyframe, so a requested start at five seconds may land earlier. Re-encoding decodes the frames around the requested range and builds a new stream, allowing the cut to start at the requested frame instead.",
        "That accuracy has a cost: a new lossy generation and more processing time. Some desktop editors offer a choice between stream copy and re-encode. Cutmoor does not expose that choice; its trim workflow is the re-encode path.",
      ],
    },
    {
      heading: "Quality and output format",
      paragraphs: [
        "The output is H.264 video with AAC audio in an MP4 container. The source dimensions are not deliberately changed, but the picture and sound are encoded again. A single high-quality export is usually difficult to distinguish from the source at normal viewing size; repeated trims and conversions are more likely to show softness or artifacts.",
        "Trim before compressing so deleted footage does not cost encoding time. Avoid converting a file immediately before trimming unless the conversion is needed for compatibility: that creates an extra generation. If you only need to shorten a clip, do not run a separate compression pass as well.",
      ],
    },
    {
      heading: "Common trim problems",
      paragraphs: [
        "Most failures are range or source-file issues rather than encoder settings.",
      ],
      bullets: [
        "Invalid range: End is blank only when you intend to keep the rest; otherwise make it later than Start.",
        "An unexpected timecode: use decimal seconds such as 12.5 if minutes and seconds are causing confusion.",
        "A slow or failed job: close heavy tabs and try a shorter clip, particularly on a phone.",
        "Soft output: start from the original rather than a downloaded social-media copy, and avoid repeated exports.",
        "A sideways result: check the source in another player and use the rotation tool if its metadata is not being respected.",
      ],
    },
  ],
  faqs: [
    {
      question: "Does Cutmoor trim without re-encoding?",
      answer:
        "No. Cutmoor decodes and re-encodes the selected range to H.264 MP4 with AAC audio. This avoids keyframe snapping but adds a lossy generation and takes longer than stream copy.",
    },
    {
      question: "Can I remove a section from the middle?",
      answer:
        "Not in one trim. Export the part before the section and the part after it as separate clips, then join them in an editor. Start and End define one continuous range only.",
    },
    {
      question: "What time formats can I enter?",
      answer:
        "Seconds such as 83, minutes and seconds such as 1:23, or hours, minutes and seconds such as 1:02:03. Decimals such as 1:02:03.5 are also accepted.",
    },
    {
      question: "Does trimming change the resolution or frame rate?",
      answer:
        "The trim tool does not ask you to change them and does not deliberately resize the picture. It re-encodes the source range to H.264 and AAC, so some quality loss is still possible.",
    },
    {
      question: "Should I trim before compressing?",
      answer:
        "Yes. Remove unwanted footage first, then compress only if the result still needs to be smaller. That avoids spending time encoding footage you will discard.",
    },
  ],
};
