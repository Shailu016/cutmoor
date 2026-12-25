import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "What three browsers answered on the same computer",
  intro: "The test above is about your device. For comparison, this is what Chrome, Edge, and Firefox told us on one Windows 11 laptop on 25 December 2026.",
  sections: [
    {
      heading: "Chrome, Edge and Firefox compared",
      paragraphs: ["All three play the common formats. They part ways on what a web page can create and record, and on the newest kinds of picture."],
      table: {
        headers: ["Format", "Chrome 159", "Edge 159", "Firefox 162"],
        rows: [
          ["H.264", "Plays, makes, records", "Plays, makes, records", "Plays, makes"],
          ["HEVC (H.265)", "Plays, makes, records", "Plays", "Plays"],
          ["VP8", "Plays, makes, records", "Plays, makes, records", "Plays, makes, records"],
          ["VP9", "Plays, makes, records", "Plays, makes, records", "Plays, makes"],
          ["AV1", "Plays, makes, records", "Plays, makes, records", "Plays, makes"],
          ["AAC sound", "Plays, makes, records", "Plays, makes, records", "Plays"],
          ["Opus sound", "Plays, makes, records", "Plays, makes, records", "Plays, makes, records"],
          ["AVIF pictures", "Opens", "Opens", "Opens"],
          ["JPEG XL pictures", "Opens", "Does not open", "Opens"],
          ["HEIC pictures", "Does not open", "Does not open", "Does not open"],
        ],
        caption: "HEVC depends on the computer, so yours may give another answer for it.",
      },
    },
    {
      heading: "What the words in the tables mean",
      paragraphs: ["Every answer is about this browser on this device, asked when you opened the page."],
      bullets: [
        "Plays: the browser says it can show a 1920 × 1080 video of that kind. With the note graphics chip, the chip does the work, which keeps large video smooth and saves battery.",
        "Makes: the browser has its own encoder for it, which a web page can use. Compress video does, to work quickly. A page can also bring an encoder along, as Audio converter does for MP3.",
        "Records: your camera, screen, or microphone can be saved in that format.",
        "Opens and Saves: for pictures, the page opens a tiny real file of each kind, and then asks the browser to write one.",
      ],
    },
    {
      heading: "HEVC is the one to watch",
      paragraphs: [
        "HEVC, also called H.265, is what many iPhones record. Browsers hand it to the graphics chip or the operating system, so the same browser can say Yes on one computer and No on the next.",
        "If a video has to play for everybody, H.264 in an MP4 file is still the safe choice. Convert video makes one from an HEVC file.",
      ],
    },
    {
      heading: "What to do when the answer is No",
      paragraphs: ["The file is usually fine. It only needs to be in a format that the browser or program in front of you can read."],
      bullets: [
        "A video will not play: turn it into an MP4 with Convert video.",
        "An iPhone photo will not open: HEIC to JPG brings its own decoder, so it works in browsers that cannot read HEIC.",
        "A picture saved from a website will not open in an older program: use AVIF to JPG.",
        "A recording plays but shows no length: Repair WebM writes it in.",
      ],
    },
    {
      heading: "For developers",
      paragraphs: [
        "The answers come from canPlayType, MediaCapabilities.decodingInfo, VideoEncoder.isConfigSupported, AudioEncoder.isConfigSupported, and MediaRecorder.isTypeSupported. A Yes is a promise and not a proof, so try a real file before you rely on it. Our [sample files](/guides/sample-files) cover the awkward cases.",
        "Three things surprised us while we built this page, all in the browser versions above:",
      ],
      bullets: [
        "FLAC has two spellings. Chrome and Edge say no to audio/flac with the codec name flac and yes to plain audio/flac. Firefox is only sure of the long form. Ask for both.",
        "Chrome says that it cannot record video/mp4;codecs=hvc1. Give it the full name, hvc1.1.6.L120.B0, and it says yes, and the recording is real HEVC.",
        "The first H.264 recording after Chrome or Edge starts stood still for 0.4 to 0.9 seconds in all six of our tries, because the encoder was still starting. Recording a blank canvas for a moment beforehand cured it.",
      ],
    },
  ],
  faqs: [],
};
