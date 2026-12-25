import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Convert video to the format the destination can open",
  intro:
    "A file extension names the container; the codecs inside decide whether a player can decode it. This converter makes a new H.264 MP4, VP8 WebM, silent GIF, or audio-only file. It always re-encodes, so choose it for compatibility or a genuine format change rather than as a routine first step.",
  sections: [
    {
      heading: "Choose by destination, not by file extension",
      paragraphs: [
        "MP4, MOV, WebM, MKV, and AVI are containers. Two files with the same extension can hold different video and audio codecs. An iPhone MOV may contain HEVC video that an older Android editor cannot read; converting it to H.264 video and AAC audio in MP4 addresses that compatibility problem.",
        "If the source is already in the format you need, conversion usually adds loss without solving anything. Use Trim video to shorten it or Compress video to reduce its bytes. Conversion is the right tool when the codec or container must change.",
      ],
      table: {
        headers: ["Need", "Choose", "Why"],
        rows: [
          ["A clip for phones, browsers, or most social apps", "MP4", "H.264 video and AAC audio have broad support."],
          ["An open web-video format", "WebM", "VP8 video and Vorbis audio work in modern browsers."],
          ["A short, silent looping animation", "GIF", "It plays inline without a video player, but is inefficient."],
          ["A small audio-only listening copy", "MP3", "Fixed 192 kbps output is widely compatible."],
          ["Audio for an Apple-friendly workflow", "M4A", "AAC audio in an MP4-family container."],
          ["Uncompressed audio for further editing", "WAV", "16-bit PCM avoids another lossy audio encode."],
        ],
      },
    },
    {
      heading: "What each output setting produces",
      paragraphs: [
        "The format buttons are complete export presets. This page does not expose resolution, bitrate, frame-rate, GIF length, or audio-bitrate sliders. The source is processed from beginning to end with the selected preset.",
      ],
      table: {
        headers: ["Output", "Encoded media", "Fixed details", "Main trade-off"],
        rows: [
          ["MP4", "H.264 + AAC", "CRF 23 video; AAC at 192 kbps; fast-start layout", "A new lossy generation even when the source was MP4."],
          ["WebM", "VP8 + Vorbis", "VP8 CRF 12 with a 6 Mbps video setting; Vorbis at 128 kbps", "Browser playback is good, but encoding can be slow."],
          ["GIF", "Silent animated image", "12 fps, 640 px wide, proportional height, 128 colours, looping", "Large files and reduced motion; audio is omitted."],
          ["MP3", "Audio only", "MP3 at 192 kbps", "No video; raising quality cannot restore a low-bitrate source."],
          ["M4A", "Audio only", "AAC at 192 kbps", "No video; not the same as an H.264 video export."],
          ["WAV", "Audio only", "16-bit PCM", "Much larger than compressed audio."],
        ],
        caption: "The 6-second GIF advice in the format picker is a recommendation, not an enforced trim or duration limit.",
      },
      callout:
        "GIF is the preset with the biggest hidden constraints: it always runs at 12 fps, always outputs at 640 px wide, and always drops sound. Prepare a short, silent source first if those defaults do not fit.",
    },
    {
      heading: "Prepare the source before converting",
      paragraphs: [
        "Conversion has no range controls. If only part of a recording belongs in the result, trim that excerpt first and convert the trimmed file. Likewise, if the destination has a strict byte limit, decide whether to compress before or after the codec change based on the source size and your device; each extra export is another lossy pass for lossy formats.",
      ],
      bullets: [
        "1. Confirm the destination actually requires a different format. Do not convert an already suitable file just because another container sounds newer.",
        "2. Trim unwanted time in Trim video first, especially before GIF or audio-only output.",
        "3. Check that the source has the sound and orientation you expect. This converter has no mute, rotate, or audio-track selector.",
        "4. Load the prepared file and choose one output format. The filename keeps the source base name and changes the extension.",
        "5. Convert, keep the tab active, and inspect the result. Use Before and After where inline preview is supported.",
        "6. Open the downloaded file in the target app or player. A successful encode does not guarantee that an old proprietary app accepts it.",
      ],
    },
    {
      heading: "Understand quality across the format choices",
      paragraphs: [
        "H.264 MP4, VP8 WebM, GIF, MP3, M4A, and decoded-then-PCM WAV all involve decoding the source. The lossy outputs also encode it again. WAV avoids a new lossy audio compression stage, but it cannot restore detail already lost in a compressed source track.",
        "For normal video compatibility, MP4 is the safest default. WebM is a delivery choice for the web, not a space-saving alternative at similar quality, and you can [edit a WebM](/guides/edit-webm-video) without converting it first. GIF trades temporal smoothness, colour depth, resolution, and audio for inline looping. Audio-only formats discard the picture by design.",
      ],
      table: {
        headers: ["Source", "Destination", "Quality expectation"],
        rows: [
          ["HEVC MOV", "H.264 MP4", "Broad compatibility with one lossy video generation."],
          ["H.264 MP4", "H.264 MP4", "Unnecessary re-encode; trim or compress instead."],
          ["Compressed video audio", "WAV", "Uncompressed container, but original compression artifacts remain."],
          ["Any video", "GIF", "Silent, 12 fps, reduced colour, and potentially a very large file."],
          ["Video with no audio", "MP3, M4A, or WAV", "There is no sound track to export; check the source first."],
        ],
      },
    },
    {
      heading: "Use the dedicated audio tool when you need control",
      paragraphs: [
        "Convert video can extract the complete audio track as MP3, M4A, or WAV, but its compressed audio outputs are fixed at 192 kbps. Extract audio is the better page when you want to choose an audio bitrate for a long recording or a small share file.",
        "Choose a compressed format for listening and sharing, or WAV when an editor can work with PCM. Neither choice improves a poor source recording. If the original audio is already heavily compressed, a higher export bitrate can make the file larger without making it sound better.",
      ],
    },
    {
      heading: "Troubleshoot format and playback problems",
      paragraphs: [
        "Start by identifying whether the issue is compatibility, file size, missing sound, or an encode failure. The format preset determines the codecs, so switching outputs is often more useful than retrying the same conversion unchanged.",
      ],
      table: {
        headers: ["Problem", "Likely cause", "Next step"],
        rows: [
          ["GIF is huge or jerky", "Long duration and full-frame animation are expensive; GIF is fixed at 12 fps.", "Trim to a very short moment and consider an MP4 loop instead."],
          ["WebM takes a long time", "VP8 encoding in WebAssembly is slower than many hardware H.264 routes.", "Use a shorter clip or a more capable desktop browser."],
          ["Audio output has no sound", "The source has no supported audio track.", "Check the source player and try a file with known audio."],
          ["MP4 still will not open", "The app may have narrow codec support or the source may be damaged.", "Verify the downloaded MP4 in another player and test a short excerpt."],
          ["MP3 or M4A is larger than expected", "The fixed 192 kbps setting may be excessive for the source or use case.", "Use Extract audio to choose a lower bitrate."],
          ["WebM uses VP8 rather than VP9", "That is the supported preset in this build.", "Keep VP8 + Vorbis for compatibility; there is no codec selector."],
          ["The output looks softer", "A lossy re-encode cannot improve the source.", "Keep the master and avoid converting copies of copies."],
        ],
      },
      callout:
        "The original file is never overwritten. The result uses a sanitized source base name with the selected extension, so check your download folder if you already have a similarly named export.",
    },
  ],
  faqs: [
    {
      question: "Can I choose only part of the video to convert?",
      answer:
        "No. This page converts from the beginning to the end of the input. Use Trim video first when you need a shorter excerpt or a GIF-ready moment.",
    },
    {
      question: "Can I change the output quality or bitrate?",
      answer:
        "Not on this page. Each format uses a fixed preset. Use Compress video for a size target or Extract audio when you need to choose an audio bitrate.",
    },
    {
      question: "Why does WebM use VP8 and Vorbis?",
      answer:
        "Those are the supported WebM codecs in this encoder build. The output is standard WebM with stereo-compatible Vorbis audio, not VP9 or Opus.",
    },
    {
      question: "Can I convert a video to audio only?",
      answer:
        "Yes. Choose MP3, M4A, or WAV to omit the video and encode the complete source audio track. MP3 and M4A use 192 kbps; WAV uses 16-bit PCM.",
    },
    {
      question: "Which audio format should I choose?",
      answer:
        "MP3 is the most universal listening format, M4A is efficient and Apple-friendly, and WAV is suitable for uncompressed editing. The right choice depends on the destination.",
    },
    {
      question: "Does MP4 conversion change the resolution?",
      answer:
        "There is no scale filter in the MP4 preset, so it does not intentionally resize the picture. Use Crop & resize when you need new dimensions or a different aspect ratio.",
    },
    {
      question: "Can I convert images or HEIC files on this page?",
      answer:
        "No. This is the video converter. Use Convert image or HEIC to JPG for photos; those tools handle image decoding, transparency, and image output formats.",
    },
    {
      question: "Can I adjust the GIF length, width, or frame rate?",
      answer:
        "No. GIF output is fixed at 12 fps and 640 px wide with proportional height. Trim the source first if you need a shorter animation.",
    },
  ],
};
