import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Why browser recordings lose their length",
  intro: "We recorded six-second clips in Chrome, Edge, and Firefox on Windows, looked inside every file, and repaired them all.",
  sections: [
    {
      heading: "Which recordings come out without a length",
      paragraphs: [
        "A website records with a part of the browser called MediaRecorder. It can hand the recording over in one piece at the end, or in small pieces while it runs. Small pieces are safer, because less is lost in a crash. In Chrome and Edge they are also what leaves the length out.",
      ],
      table: {
        headers: ["Browser", "Saved in one piece", "Saved in small pieces"],
        rows: [
          ["Chrome 159", "Length and index are there", "Both are missing"],
          ["Edge 159", "Length and index are there", "Both are missing"],
          ["Firefox 162", "Both are missing", "Both are missing"],
        ],
        caption: "WebM and MKV files with VP8, VP9, AV1, and H.264 video, as far as each browser can record them. After the repair, every file had both.",
      },
    },
    {
      heading: "What a missing length looks like",
      paragraphs: ["The recording is complete and plays from start to finish. Only the information around it is missing, and that shows up in a few ways."],
      bullets: [
        "File Explorer on Windows leaves the length empty.",
        "A web page reads the length as Infinity, so a progress bar built on it never moves.",
        "The slider will not jump ahead, because the file has no list of places to jump to.",
      ],
    },
    {
      heading: "What the repair changes, and what it leaves alone",
      paragraphs: [
        "A video file is a long row of small packets of picture and sound. The tool reads each packet and writes it, byte for byte, into a new file. At the end it knows how long the recording is. It then writes that length, and an index of the places a player can jump to.",
        "We decoded the files before and after and compared them. In all 28 WebM and MKV recordings the picture and the sound were identical. We also cut three files off in the middle on purpose, and everything up to the cut was saved.",
        "The repaired recording can be trimmed or cropped like any other video. The guide to [editing a WebM](/guides/edit-webm-video) shows which tool does what.",
      ],
    },
    {
      heading: "Why some files come back as MKV",
      paragraphs: [
        "Chrome and Edge can put H.264 video into a file they call .webm, although the WebM format does not allow it. The repaired file is an MKV, which does. The picture is the same, and you can use Convert video if you need an MP4.",
      ],
    },
    {
      heading: "If you build a recorder yourself",
      paragraphs: [
        "In Chrome and Edge, call start() without a time slice and take the one piece that arrives when the recording stops. In our tests that file had a length and an index. Firefox leaves both out either way, so its files need a repair afterwards.",
        "Our own Screen recorder, Webcam recorder, and Voice recorder do this repair for you as soon as you press Stop.",
      ],
    },
    {
      heading: "What cannot be repaired",
      paragraphs: ["Some damage goes deeper than a missing length."],
      bullets: [
        "The beginning of the file is gone. The first part says what kind of video follows, and nothing can be read without it.",
        "The picture froze or the sound dropped out while recording. Those moments were never saved.",
        "The file is an MP4. This page is for WebM and MKV.",
      ],
    },
  ],
  faqs: [],
};
