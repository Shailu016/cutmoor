import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "Why the file is too big",
      paragraphs: [
        "An uncompressed WAV recording stores every sample. At 16-bit, 48 kHz stereo that is about 690 MB for one hour, so even a few minutes can pass an email limit. MP3, M4A and OGG store far less data by dropping detail that is hard to hear.",
        "Gmail Help says personal accounts can attach up to 25 MB, and that a larger file is turned into a Google Drive link. Work and school accounts have limits set by their administrator, and other mail services set their own, so check where the message is going."
      ]
    },
    {
      heading: "Size by length and bitrate",
      paragraphs: [
        "For compressed audio the size is close to bitrate multiplied by length. Picture, tags and container add a little on top."
      ],
      table: {
        headers: [
          "Bitrate",
          "10 minutes",
          "30 minutes",
          "1 hour"
        ],
        rows: [
          [
            "32 kbps",
            "2.4 MB",
            "7.2 MB",
            "14.4 MB"
          ],
          [
            "48 kbps",
            "3.6 MB",
            "10.8 MB",
            "21.6 MB"
          ],
          [
            "64 kbps",
            "4.8 MB",
            "14.4 MB",
            "28.8 MB"
          ],
          [
            "96 kbps",
            "7.2 MB",
            "21.6 MB",
            "43.2 MB"
          ],
          [
            "128 kbps",
            "9.6 MB",
            "28.8 MB",
            "57.6 MB"
          ]
        ],
        caption: "Calculated sizes with 1 MB = 1,000,000 bytes. Leave a margin under any limit."
      }
    },
    {
      heading: "Choose settings for what is in the recording",
      paragraphs: [
        "For one voice, such as a lecture, interview or voice note, choose mono. It puts all the bits into a single channel, so speech holds up better at a low bitrate. 64 kbps mono is a comfortable choice and 48 kbps still works for plain speech. Test 32 kbps by listening before you send it.",
        "For music, keep stereo and stay at 128 kbps or more. If that does not fit, send a link instead of an attachment: squeezing music into a very low bitrate is easy to hear."
      ]
    },
    {
      heading: "Compress it on your device",
      paragraphs: [
        "Open Compress audio at /tools/compress-audio. The file is processed in your browser and is not uploaded."
      ],
      bullets: [
        "1. Choose the recording.",
        "2. Pick MP3 for the widest playback, then a bitrate from the table.",
        "3. Tick Mono for speech.",
        "4. Check the expected size shown on the page, then press Compress audio.",
        "5. Play the result and confirm the size before attaching it."
      ]
    },
    {
      heading: "Still too large",
      paragraphs: [
        "Shorten what you send. Remove silence at /tools/remove-silence shortens long pauses in speech, and the MP3 cutter at /tools/audio-cutter keeps only the part that matters. Splitting a long recording into two messages also works.",
        "Compress from the original recording where you can. Encoding an already compressed file again loses a little more detail each time."
      ]
    }
  ],
  faqs: [
    {
      question: "How long a recording fits in 25 MB?",
      answer: "By calculation, about 52 minutes at 64 kbps, 69 minutes at 48 kbps and 26 minutes at 128 kbps. Aim lower than the limit to leave a margin."
    },
    {
      question: "Does zipping an MP3 make it smaller?",
      answer: "Hardly at all. MP3, M4A and OGG are already compressed, so a zip archive saves very little. Lower the bitrate or shorten the recording instead."
    },
    {
      question: "Should I send MP3 or M4A?",
      answer: "Choose MP3 if you do not know what the recipient uses. M4A is also widely supported and can sound a little better at the same size."
    },
    {
      question: "Is my recording uploaded while compressing?",
      answer: "No. The compression runs inside the page on your own device. Your recording only leaves it when you attach it to your email yourself."
    }
  ]
};
