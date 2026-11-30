import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "What extraction actually does",
      paragraphs: [
        "A video can contain several audio streams: the main mix, commentary, another language, or a music bed. Cutmoor reads a local video or audio file and writes a new audio-only file. It discards the picture rather than copying the source container.",
        "All three Cutmoor outputs are re-encodes. MP3 and M4A use lossy compression, so they add another generation to an already-compressed soundtrack. WAV uses uncompressed 16-bit PCM: it avoids further lossy compression, but it cannot restore detail the source lost and it may reduce a higher-bit-depth source to 16 bits.",
      ],
    },
    {
      heading: "What Cutmoor does automatically",
      paragraphs: [
        "You choose the input, output format, and—for MP3 or M4A—one of three bitrates. Cutmoor handles the stream selection and encoding without an advanced settings panel.",
      ],
      bullets: [
        "Formats: MP3, M4A (AAC), or WAV. FLAC is not an export option.",
        "Compressed-output bitrates: 128, 192, or 320 kbps. WAV ignores the bitrate choice and is exported as 16-bit PCM.",
        "Audio tracks: the encoder selects one audio stream automatically. There is no track picker for files with multiple soundtracks.",
        "Channels and sample rate: no mono/stereo conversion or sample-rate control is exposed. The output follows the decoded source unless the codec imposes its own constraints.",
        "Processing: there is no stream-copy mode, loudness normalization, high-pass filter, compressor, limiter, or noise-reduction control.",
      ],
      callout:
        "M4A is still a re-encode in Cutmoor, not a lossless copy of an AAC track. Use an audio editor when you need FLAC, track selection, channel conversion, or loudness processing.",
    },
    {
      heading: "Pick the right supported format",
      paragraphs: [
        "Choose by destination and by whether you will edit the sound again. The size figures below are bitrate arithmetic, not measured Cutmoor benchmarks; container overhead makes the real file a little larger.",
      ],
      table: {
        headers: ["Format", "Cutmoor encoding", "Approximate size", "Best for"],
        rows: [
          ["MP3", "128, 192, or 320 kbps", "0.96–2.4 MB per minute", "Sharing and older players"],
          ["M4A", "AAC at 128, 192, or 320 kbps", "0.96–2.4 MB per minute", "Apple devices and modern players"],
          ["WAV", "16-bit PCM", "Depends on sample rate and channels", "Editing and further processing"],
        ],
        caption:
          "One minute at 128 kbps is about 0.96 decimal MB. A higher bitrate cannot restore quality already lost in the source.",
      },
    },
    {
      heading: "Bitrate, mono, and stereo: what needs another editor",
      paragraphs: [
        "For background, bitrate is the amount of data used each second. More bits can preserve more detail, but increasing a low-quality source to 320 kbps does not make it sound better. In Cutmoor, 192 kbps is a reasonable starting point for music or speech; 128 kbps saves space, while 320 kbps is useful when compatibility is not a concern.",
        "Mono can halve the data needed for one voice, while stereo preserves left-right information in music. Cutmoor does not provide a channel selector or a 64 or 96 kbps option. If a source has one silent or duplicated channel, fold it to mono in an audio editor before extraction rather than assuming Cutmoor will do it.",
      ],
    },
    {
      heading: "Extract audio step by step",
      paragraphs: [
        "Open Extract audio and choose a file from your device. The source is processed locally, so there is no upload step.",
      ],
      bullets: [
        "1. Choose MP3, M4A, or WAV.",
        "2. For MP3 or M4A, select 128, 192, or 320 kbps. The default is 192 kbps.",
        "3. For WAV, remember that the output is 16-bit PCM and will be much larger than a compressed format.",
        "4. Press Extract, wait for the result, and download the audio file.",
        "5. Listen to the beginning, end, and a loud passage. Check sync against the original video before editing or publishing.",
      ],
    },
    {
      heading: "Podcast and voiceover work",
      paragraphs: [
        "A common external workflow is to keep an untouched master, clean and level the audio in an editor, then export a compressed release copy. Cutmoor can produce the extracted source file, but it does not perform those editing steps.",
        "Loudness targets, high-pass filtering, compression, limiting, sample-rate conversion, and 24-bit WAV export all require an audio editor. Match the sample rate expected by your video editor when you hand off a voiceover, and keep the original recording so later processing does not have to undo an avoidable generation.",
      ],
    },
    {
      heading: "Rights and source quality",
      paragraphs: [
        "Extracting a track does not change who owns it. Use recordings you made, licensed material, or audio the owner has permitted you to reuse. A streaming platform's terms are not a copyright licence, and a downloaded copy is often compressed again before it reaches you.",
        "For client work, confirm that the client controls the recording and has permission from the performers. Keep the licence or release with the project files.",
      ],
    },
  ],
  faqs: [
    {
      question: "Does extracting audio reduce quality?",
      answer:
        "MP3 and M4A add a lossy encode. WAV avoids further lossy compression but exports 16-bit PCM and cannot restore detail already missing from the source. Cutmoor does not offer a lossless stream copy.",
    },
    {
      question: "Can Cutmoor export FLAC?",
      answer:
        "No. The audio tool exports MP3, M4A, or WAV only. Use a dedicated audio converter if you need lossless FLAC compression.",
    },
    {
      question: "Can I choose a mono track or a different audio stream?",
      answer:
        "No. Cutmoor selects one audio stream automatically and has no track, channel, or sample-rate controls. Prepare a separate mono or alternate-track file in an audio editor first.",
    },
    {
      question: "Why is the extracted audio out of sync?",
      answer:
        "The source may have delayed timestamps, variable frame rate, or multiple audio tracks. Extract from the original local file and compare the waveform with the picture; use an editor for a precise offset.",
    },
    {
      question: "Can Cutmoor extract audio from YouTube or another streaming site?",
      answer:
        "No. Cutmoor works with files on your device and does not download videos from URLs. Any download or reuse must comply with the rights holder's permission and the platform's terms.",
    },
  ],
};
