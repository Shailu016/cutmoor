import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "Pick the part before you pick the format",
      paragraphs: [
        "A ringtone is short, so the part you choose matters more than any setting. Start on a beat or at the first word of a line, because a phone plays it from the beginning every time and a half-finished word sounds like a mistake. A chorus or a recognisable intro usually works better than a quiet verse.",
        "Keep it to 30 seconds or less. Apple's instructions say an iPhone ringtone can be up to 30 seconds long, and a call is often answered well before that on any phone."
      ]
    },
    {
      heading: "Cut it with the MP3 cutter",
      paragraphs: [
        "Open the MP3 cutter at /tools/audio-cutter. The song is read from your device and the cut is made in the page, so it is not uploaded."
      ],
      bullets: [
        "1. Choose the song or recording. MP3, M4A, WAV, FLAC and OGG all work.",
        "2. Drag the two handles on the waveform, or type exact times such as 0:42.5.",
        "3. Press play to hear only the part you are keeping, and adjust until the start sounds clean.",
        "4. Add a 1 or 2 second fade out so the loop does not stop abruptly.",
        "5. Save as MP3 for Android, or as M4A or MP3 for GarageBand on iPhone."
      ],
      callout: "Very long or large files (over about 60 MB or 30 minutes) show no waveform. Type the start and end times instead."
    },
    {
      heading: "Set it on Android",
      paragraphs: [
        "Google's Android help gives the path Settings, then Sound & vibration, then Ringtone. To add your own file from a computer, connect the phone by USB and copy the MP3 into its Ringtones folder, then pick it in that menu. If the cut is already on the phone, move it into the Ringtones folder with the phone's file manager.",
        "Menu names differ between phone makers, and some steps need Android 12 or newer. To use the tone for one person only, open that contact and use its Set ringtone option."
      ]
    },
    {
      heading: "Set it on iPhone with GarageBand",
      paragraphs: [
        "Apple's documented route uses the free GarageBand app. Save the cut to the Files app, import it into a GarageBand project from Files, then share the project as a ringtone and choose it as your ringtone or text tone.",
        "Apple notes that a protected file cannot be used as a ringtone, and that a dimmed file in the picker may simply not be downloaded to the phone yet. Newer iOS versions may offer shorter routes; follow what your phone shows."
      ]
    },
    {
      heading: "If the ringtone is too quiet",
      paragraphs: [
        "A tone cut from a quiet recording can be hard to hear in a pocket. Run it through Change volume at /tools/change-volume and boost it by a few decibels. The tool passes boosts through a limiter so the loudest moments do not crackle. Listen to the result before setting it, because a large boost also raises background noise.",
        "Use music you have the right to use. Making a personal tone from your own recording is simple; sharing someone else's song is not the same thing."
      ]
    }
  ],
  faqs: [
    {
      question: "How long can a ringtone be?",
      answer: "Apple says an iPhone ringtone can be up to 30 seconds long. Android is more flexible, but keeping to 30 seconds means the same file suits both."
    },
    {
      question: "Which format should I save?",
      answer: "Save MP3 for Android, which is what Google's help describes copying into the Ringtones folder. For iPhone, GarageBand imports the audio file and creates the ringtone itself, so MP3 or M4A is fine."
    },
    {
      question: "Can I use a song from a streaming app?",
      answer: "Usually not. Streamed and protected downloads cannot be opened as ordinary files. Use a file you own that you can open from your phone's or computer's storage."
    },
    {
      question: "Is my song uploaded when I cut it?",
      answer: "No. The MP3 cutter reads the file in your browser and saves the cut back to your device. The page downloads the audio engine, but your file is not sent anywhere."
    }
  ]
};
