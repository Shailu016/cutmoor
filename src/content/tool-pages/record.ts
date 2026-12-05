import { ok, page } from "../page-kit";
import type { PageGroupText } from "../tool-pages";

const TESTED = "short recordings of a few seconds, using Chrome's test devices";
const BROWSER = "A current version of Chrome, Edge, Firefox, or Safari. Checked in desktop Chrome on Windows with test devices; real cameras, other browsers, and phones are not tested yet.";
const LIMITS = ["The recording is held in memory until you save it, so very long recordings can fail. Save in parts."];
const FORMAT = "Your browser's own recorder: MP4 where it can, otherwise WebM.";

export const pages: PageGroupText = {
  "screen-recorder": page({
    thing: "recording",
    browser: "Desktop Chrome, Edge, Firefox, or Safari. Phone browsers do not allow screen recording. Checked in desktop Chrome on Windows only.",
    title: "Screen recorder online: no install, no upload",
    description: "Record your screen, a window or a tab, with sound and microphone. No install, no sign-up, no watermark. The recording is never uploaded.",
    intro: "Record a walkthrough, a bug, or a lesson without installing anything. Pick a screen, a window, or a browser tab, add your microphone if you like, and save the video when you stop. This page shows no ads, and the recording stays on your device.",
    steps: [["Choose sound", "Tick tab or computer sound, and your microphone if you will talk."], ["Pick what to share", "Press the button and choose a screen, window, or tab."], ["Stop and save", "Press Stop recording, watch it back, and download."]],
    faqs: [
      ["Why is there no computer sound?", "Browsers and systems differ. Chrome usually offers sound when you share a tab, or the whole screen on Windows, and you must tick its share audio box."],
      ["Can I record on my phone?", "No. Phone browsers do not let web pages record the screen. Use the recorder built into your phone."],
      ["Which file do I get?", "MP4 if your browser can record it, otherwise WebM. Convert a WebM with the video converter if an app will not open it."],
    ],
    compat: { inputs: ok("Screen, window, or browser tab"), outputs: ok("MP4", "WebM"), codecs: FORMAT, maxTested: TESTED, resolutions: "The size your browser captures, up to 30 frames a second.", metadata: "No location or account details are added by this page.", limitations: LIMITS },
  }),
  "webcam-recorder": page({
    thing: "recording",
    browser: BROWSER,
    title: "Webcam recorder online: record video, no upload",
    description: "Record video from your camera with sound and download it. No install, no account, no watermark. Your recording is never uploaded.",
    intro: "Record a quick message, practise a talk, or check how you look before a call. Choose the front or back camera, record with or without sound, and download the video. This page shows no ads, and nothing you record is uploaded.",
    steps: [["Set up", "Pick the camera and whether to record sound."], ["Record", "Press Start and allow the camera when your browser asks."], ["Save", "Press Stop, watch it back, and download."]],
    faqs: [
      ["Is the camera on before I press record?", "No. The camera is opened only when you press the button, and it is released as soon as you stop."],
      ["Why was permission refused?", "Check the camera icon in the address bar and your system privacy settings, then reload the page."],
      ["Is the picture mirrored?", "The file is saved as the camera sees it. Use Rotate video if you want to mirror it."],
    ],
    compat: { inputs: ok("Camera and microphone"), outputs: ok("MP4", "WebM"), codecs: FORMAT, maxTested: TESTED, resolutions: "Up to 1280 × 720 when the camera allows it.", metadata: "No location or account details are added by this page.", limitations: LIMITS },
  }),
  "voice-recorder": page({
    thing: "recording",
    browser: BROWSER,
    title: "Voice recorder online: record audio, no upload",
    description: "Record your voice with the microphone and download the file. Noise reduction, pause and resume. No sign-up, and never uploaded.",
    intro: "Capture a voice note, an interview answer, or a line for a video. Press start, pause when you need to, and download the file. Noise reduction and echo cancelling can be turned off for music. This page shows no ads and keeps the sound on your device.",
    steps: [["Set up", "Choose noise reduction, echo cancelling, and loudness."], ["Record", "Press Start recording and allow the microphone."], ["Save", "Press Stop, listen, and download."]],
    faqs: [
      ["Can I get an MP3?", "The browser records M4A or WebM. Open the saved file in the audio converter to make an MP3."],
      ["Why does music sound odd?", "Noise reduction and loudness control are made for speech. Untick all three for music."],
      ["Does it record phone calls?", "No. It records only what your microphone hears. Check the law and ask permission before recording other people."],
    ],
    compat: { inputs: ok("Microphone"), outputs: ok("M4A", "WebM audio"), codecs: "Your browser's own recorder: AAC or Opus.", maxTested: TESTED, resolutions: "Not a video format.", metadata: "No location or account details are added by this page.", limitations: LIMITS },
  }),
};
