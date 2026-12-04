import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "Two families: lossy and lossless",
      paragraphs: [
        "Lossless formats keep the audio exactly. WAV usually stores it uncompressed, and FLAC packs the same information into a smaller file. Lossy formats, including MP3, AAC in an M4A file and Vorbis in an OGG file, discard detail to get much smaller.",
        "The difference matters most when you plan to edit and save again. Each lossy save loses a little more, while a lossless copy can be saved repeatedly without change."
      ]
    },
    {
      heading: "The formats side by side",
      paragraphs: [
        "Sizes depend on the settings and, for FLAC, on the sound itself."
      ],
      table: {
        headers: [
          "Format",
          "Type",
          "Rough size per minute",
          "Good for"
        ],
        rows: [
          [
            "MP3",
            "Lossy",
            "1.4 MB at 192 kbps",
            "Sharing; plays almost everywhere"
          ],
          [
            "M4A (AAC)",
            "Lossy",
            "1.4 MB at 192 kbps",
            "Phones; good quality at lower bitrates"
          ],
          [
            "OGG (Vorbis)",
            "Lossy",
            "1.4 MB at 192 kbps",
            "Games and open-source software"
          ],
          [
            "WAV (16-bit, 48 kHz stereo)",
            "Lossless, uncompressed",
            "11.5 MB",
            "Editing and programs that require it"
          ],
          [
            "FLAC",
            "Lossless, compressed",
            "Varies; smaller than WAV",
            "Keeping an archive copy"
          ]
        ]
      }
    },
    {
      heading: "Conversions that help and ones that do not",
      paragraphs: [
        "Converting WAV or FLAC to MP3 or M4A saves a lot of space. Converting WAV to FLAC saves space with no loss. Converting M4A to MP3 helps when an older device cannot play M4A, at the cost of one more lossy encode.",
        "Converting MP3 to WAV or FLAC makes a much larger file with the same sound as the MP3. Do it only when a program insists on that format."
      ]
    },
    {
      heading: "Convert in your browser",
      paragraphs: [
        "Open the Audio converter at /tools/audio-converter. It also takes the sound out of a video file, and the file is not uploaded."
      ],
      bullets: [
        "1. Choose the audio or video file.",
        "2. Pick MP3, M4A, WAV, FLAC or OGG.",
        "3. For a lossy format, pick a bitrate. 192 kbps is a sensible default for music.",
        "4. Convert, play the result, and keep the original."
      ]
    },
    {
      heading: "What about Opus",
      paragraphs: [
        "Opus is an efficient lossy format used by many calling and messaging apps. Cutmoor reads it as an input, but does not offer it as an output because its encoder fails in the browser build of FFmpeg that Cutmoor uses. Pick M4A or MP3 instead."
      ]
    }
  ],
  faqs: [
    {
      question: "Is WAV better quality than MP3?",
      answer: "A WAV made from the original recording keeps more detail. A WAV made from an MP3 does not: it only holds the MP3's sound in a bigger file."
    },
    {
      question: "Which format should I keep as my master copy?",
      answer: "Keep the original recording. If it is lossless, FLAC is a space-saving way to store it without losing anything. Make MP3 or M4A copies for sharing."
    },
    {
      question: "Is M4A the same as AAC?",
      answer: "M4A is the file container and AAC is the usual audio coding inside it. Software that says it saves AAC often produces a .m4a file."
    },
    {
      question: "What bitrate is good enough?",
      answer: "For music, 192 kbps is a safe choice and many listeners are happy with 128 kbps. For one voice, 64 kbps mono is usually clear. Listen to your own result to decide."
    }
  ]
};
