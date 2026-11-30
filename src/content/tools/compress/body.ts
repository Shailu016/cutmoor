import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Compress video: choose a target that keeps the picture usable",
  intro:
    "A smaller target asks the encoder to discard more detail. The useful question is not “how small can this get?” but “what is the smallest file the destination actually needs?” Start with the upload limit, leave a little headroom, and compare the exported clip before replacing your original.",
  sections: [
    {
      heading: "When compression is the right tool",
      paragraphs: [
        "Compression changes the amount of data used for both picture and sound. It is the right first step when a finished clip is too large for its destination, or when a high-resolution recording is more detailed than the place you will share it can use.",
        "If the problem is unwanted time at the start or end, trim first. If the problem is a horizontal frame in a vertical feed, resize first. Conversion changes the container and codecs; it is not a size target. Choosing the tool that matches the problem avoids an unnecessary extra encode.",
      ],
      table: {
        headers: ["Situation", "Use", "Reason"],
        rows: [
          ["An upload form rejects the file", "Compress video", "A percentage or custom MB target directly addresses the limit."],
          ["A long recording has dead air", "Trim video", "Removing seconds saves bytes without softening the remaining picture."],
          ["A landscape clip must become 9:16", "Crop & resize", "The frame geometry must change, not just the bitrate."],
          ["An older app cannot open MOV", "Convert video", "H.264 in MP4 is the compatibility export."],
        ],
        caption: "For a clip with several problems, prepare the edit before the final size-targeted export.",
      },
    },
    {
      heading: "What the size controls actually change",
      paragraphs: [
        "After loading a file, Cutmoor checks its duration, displayed dimensions, codecs, and the encoders available in your browser. The percentage buttons are only offered when the estimated minimum size leaves room to save at least 5 percent. A custom target accepts 1 MB or more; the tool uses binary megabytes for its calculation.",
        "The target is converted into an estimated video bitrate after reserving space for audio; the browser route also leaves headroom for container overhead. Cutmoor then chooses the original resolution, 1080p, 720p, or 480p when that size can carry the target at a sensible bitrate and the browser can encode it. A target is a planning input, not a promise that the finished file will be exactly that number.",
      ],
      table: {
        headers: ["Control", "What Cutmoor does", "What to check"],
        rows: [
          ["25%, 50%, 75%, or 90% smaller", "Offers reachable reductions based on this file's length and estimated minimum.", "The target in MB shown below the buttons."],
          ["Custom MB", "Works backward from duration to a total bitrate.", "It must be below the original to produce a useful reduction."],
          ["Automatic quality", "Uses size mode when duration and a target are known; otherwise makes the best version it can.", "The note may say the clip is already near its smallest useful size."],
          ["Automatic resolution", "Lowers the height only when the target needs it and the encoder supports that height.", "The note names the selected resolution before you start."],
        ],
      },
      callout:
        "Leave headroom. If a form says 25 MB, a target slightly below 25 MB is safer than aiming at the ceiling, because bitrate variation and container data can move the final size.",
    },
    {
      heading: "A practical compression workflow",
      paragraphs: [
        "Work from a copy and decide where the result will be used before opening the tool. A messaging app may compress the clip again, while a document attachment or cloud link usually sends the file unchanged. That difference determines how much quality you should spend.",
      ],
      bullets: [
        "1. Check the destination's current file-size and duration rules. Do not rely on a remembered limit from an older app version.",
        "2. Remove unwanted footage in Trim video first, then load the finished edit into Compress video.",
        "3. Try a moderate percentage for a first pass. Move to a smaller target only if the result is still too large.",
        "4. For a hard limit, enter a custom MB value below that limit and read the resolution note before starting.",
        "5. Keep the tab active. The output panel shows progress, elapsed time, and an estimate only when progress can be measured.",
        "6. When the job finishes, compare Before and After, then check the actual byte size in the result summary. Download only after checking the first and last seconds and the dialogue or music you care about.",
      ],
    },
    {
      heading: "Spend the bitrate on what moves",
      paragraphs: [
        "Resolution is easy to judge on a paused frame; motion, grain, shadows, and fine texture decide how quickly a clip needs more data. A stationary interview can tolerate a lower bitrate than a dance performance, even at the same dimensions. This is why an automatic setting is a better starting point than chasing one bitrate for every video.",
      ],
      table: {
        headers: ["Footage", "Good starting approach", "Why"],
        rows: [
          ["Talking head with little movement", "Try 50% smaller and keep the original resolution if offered.", "Stable backgrounds and faces usually survive a moderate reduction."],
          ["Fast sport, foliage, or confetti", "Prefer keeping resolution and accept a larger file if possible.", "Busy motion needs more bits and reveals artifacts quickly."],
          ["4K clip for a 1080p feed", "Let the target recommend 1080p rather than crushing 4K into a tiny bitrate.", "Fewer pixels can look cleaner than the same frame with heavy compression."],
          ["Screen recording with small text", "Keep the highest practical resolution and test text at normal playback size.", "Softening thin letters can make the recording hard to follow."],
        ],
        caption: "These are workflow choices, not fixed quality guarantees; the source and target still matter.",
      },
    },
    {
      heading: "How the encoder and sound are chosen",
      paragraphs: [
        "Cutmoor prefers the browser's native WebCodecs H.264 encoder when it can decode the source and produce a supported size. That route can use device video hardware. The bundled FFmpeg WebAssembly encoder is the fallback when the browser route cannot start or cannot decode the source.",
        "Frame rate is automatic. The native route caps output to 30 fps when the video is at least 20 minutes long or planned video bitrate is below 1,500 kbps; otherwise it caps output at 60 fps. The FFmpeg fallback applies no frame-rate conversion filter. Having no manual selector therefore does not mean a 60 fps source is always preserved.",
        "Compatible stereo AAC at up to 192 kbps can be copied into the new MP4 without another sound encode. On the native video route, converted audio uses 128 kbps, or 96 kbps for videos at least one hour long; an audio-only FFmpeg step within that route uses the same selected native-route target. The full FFmpeg video fallback uses 128 kbps.",
        "If audio conversion fails on the native route, the job stops and offers Continue without sound rather than silently discarding the track. Choosing it explicitly drops the audio and retries the video. The option is not offered for unrelated failures, and the retry can still fail.",
      ],
      table: {
        headers: ["Source condition", "Expected route", "Important limit"],
        rows: [
          ["Browser-decodable SDR video with a supported H.264 output size", "Browser encoder first", "Only tested output heights are offered."],
          ["Native route at 20+ minutes or below 1,500 kbps video bitrate", "Output capped at 30 fps", "No manual frame-rate selector; check the result if 60 fps matters."],
          ["Compatible low-to-medium bitrate stereo AAC", "Audio may be copied", "Multichannel or higher-bitrate audio may need conversion."],
          ["Browser cannot decode or encode the video", "FFmpeg fallback", "Usually slower and more dependent on memory."],
          ["AV1 that this browser cannot decode", "Job is blocked", "Use a recent Chrome or Edge, or an H.264 SDR copy."],
          ["HDR AV1", "Job is blocked", "Cutmoor will not make an SDR-looking conversion without saying so."],
        ],
      },
    },
    {
      heading: "Read the result notes before trying again",
      paragraphs: [
        "The result summary is more useful than a success message alone. It shows the real output size, processing time, and any qualification about the target or audio. A clip that did not shrink may already be efficient, may use a codec the selected route cannot improve, or may have hit a minimum useful bitrate.",
      ],
      table: {
        headers: ["What you see", "Likely reason", "Next step"],
        rows: [
          ["“The result is not smaller than the original”", "The source was already compact or the minimum quality floor was reached.", "Keep the original, trim it, or accept that there is little to save."],
          ["“The result is above the target”", "Encoder variation, overhead, or a minimum bitrate pushed it over.", "Allow more headroom or choose a lower resolution if offered."],
          ["A much lower resolution than expected", "The requested bitrate could not support the original frame cleanly.", "Raise the target if the extra pixels matter."],
          ["Sound could not be converted", "The native route has no usable audio route for that track.", "Try another browser, or explicitly choose Continue without sound to retry without audio."],
          ["AV1 or HDR warning before the job", "The available decoder or colour-handling route is unsuitable.", "Use an H.264 SDR copy or a browser with AV1 support."],
          ["Encoder download or slow start", "The media engine is being fetched and initialized for the first time.", "Keep the tab open; later jobs reuse the cached engine."],
        ],
      },
      callout:
        "For long or large jobs, keep the device charged and the screen awake. Cancel if you chose the wrong target; the original remains untouched and your settings stay available for another run.",
    },
    {
      heading: "Keep one master and export once",
      paragraphs: [
        "Every compression pass is lossy. Repeatedly downloading a messaging-app version, editing it, and compressing it again compounds artifacts that no later quality setting can restore. Keep the camera original or highest-quality edit as the master, and make a separate share copy.",
        "If several destinations need different sizes, export each from the same master rather than from the previous destination's copy. Check the downloaded file in the app or player that will actually play it; the inline preview is useful for comparison but does not reproduce every platform's playback behaviour.",
      ],
    },
  ],
  faqs: [
    {
      question: "Is the target file size guaranteed?",
      answer:
        "No. Cutmoor estimates a bitrate from the duration and reserves room for audio and overhead, but real encoders vary with the picture. The result summary reports the actual size and tells you when it is above the target.",
    },
    {
      question: "What does “50% smaller” mean?",
      answer:
        "It aims for roughly half the original byte size, not half the resolution or half the quality. The available percentages depend on the video's length and the smallest result the encoder can reasonably make.",
    },
    {
      question: "Why did Cutmoor lower the resolution?",
      answer:
        "The target did not leave enough bitrate for a clean picture at the original dimensions. A smaller frame with more bits per pixel often looks better than a large, heavily compressed frame.",
    },
    {
      question: "Which encoder does Cutmoor use?",
      answer:
        "It prefers the browser's H.264 encoder when the source and output size are supported, because that can use device hardware. It uses the bundled FFmpeg encoder for other routes or as an early fallback.",
    },
    {
      question: "Will compression keep 60 fps?",
      answer:
        "Not always. The native route caps output to 30 fps at 20 minutes or longer, or below 1,500 kbps planned video bitrate; otherwise its ceiling is 60 fps. The FFmpeg fallback applies no frame-rate conversion filter. Check the exported file when smooth motion matters.",
    },
    {
      question: "Which audio bitrate does compression use?",
      answer:
        "The native video route uses 128 kbps, or 96 kbps for videos at least one hour long. The full FFmpeg video fallback uses 128 kbps. Compatible stereo AAC can be copied instead of re-encoded, so the retained track may keep its original bitrate.",
    },
    {
      question: "Can I compress a video without sound?",
      answer:
        "There is no routine remove-audio switch. A source with no audio stays silent. If native-route audio conversion fails, Cutmoor offers Continue without sound; choosing it explicitly omits audio and retries. Unrelated failures do not offer that option, and the retry can still fail.",
    },
    {
      question: "Why does the first job download an encoder?",
      answer:
        "Some routes need the FFmpeg WebAssembly program, which is fetched once and cached by the browser. Browser-native routes may avoid that download. Your video itself is not uploaded.",
    },
    {
      question: "Why can the compressed file be larger than the original?",
      answer:
        "The original may already use an efficient codec or low bitrate. Re-encoding it to H.264 and AAC can add data, especially when the target is not actually smaller. Keep the original in that case.",
    },
  ],
};
