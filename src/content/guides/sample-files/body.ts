import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "What these files are for",
      paragraphs: [
        "Most test files are perfect, which is why problems turn up only after a site or an app is live. Each file here has one thing that is unusual or broken, so you can see what your upload form, player, or converter does with it.",
        "There are 37 files, and all of them together are 1.4 MB. The scenes are drawn in code and the sounds are made by a script, so nobody is in them and nobody else has rights to them. You may use, change, and share them, also at work, without asking us or naming us.",
      ],
      callout: "Click a file name to save the file. Not sure what your own browser can open? [Browser codec test](/tools/codec-test) tells you in a second.",
    },
    {
      heading: "Sample video files",
      paragraphs: ["Most of them show the same lake, with a clock in the corner of the picture and a beep each second. That makes it easy to see where a cut landed, or if picture and sound still belong together."],
      table: {
        headers: ["File", "What is inside", "What it catches"],
        rows: [
          ["[normal.mp4](/samples/test/normal.mp4), 57 KB", "H.264 and AAC, 640 × 360, 5 seconds, with a clock in the picture", "Nothing. It is the one to compare the others with"],
          ["[index-at-end.mp4](/samples/test/index-at-end.mp4), 57 KB", "The same video, with its index at the end of the file", "Players that need the whole file before they can start"],
          ["[rotated-90.mp4](/samples/test/rotated-90.mp4), 61 KB", "Stored on its side with a note to turn it, as a phone does", "Programs that ignore the note show it lying down"],
          ["[variable-frame-rate.mp4](/samples/test/variable-frame-rate.mp4), 50 KB", "24 pictures a second, then 4, then 24 again", "Sound that drifts away from the picture after converting"],
          ["[no-sound.mp4](/samples/test/no-sound.mp4), 50 KB", "A picture and no soundtrack", "Code that expects a soundtrack"],
          ["[one-hour.mp4](/samples/test/one-hour.mp4), 28 KB", "A full hour, with one picture every ten seconds", "Clocks and sliders that only think in minutes"],
          ["[odd-size.webm](/samples/test/odd-size.webm), 40 KB", "VP9 at 321 × 181 pixels", "Encoders that only take even numbers"],
          ["[no-length.webm](/samples/test/no-length.webm), 124 KB", "A Chrome recording with no length and no index", "Players with no time and no slider. [Repair WebM](/tools/fix-webm) fixes it"],
          ["[transparent.webm](/samples/test/transparent.webm), 9 KB", "VP9 with a see-through background", "Programs that lose the transparency and show plain orange"],
          ["[av1.webm](/samples/test/av1.webm), 57 KB", "AV1 picture and Opus sound", "Older phones, televisions, and editors"],
          ["[hevc-10bit.mp4](/samples/test/hevc-10bit.mp4), 50 KB", "HEVC (H.265) with 10-bit colour", "Computers without a suitable graphics chip"],
          ["[two-soundtracks.mkv](/samples/test/two-soundtracks.mkv), 63 KB", "H.264 with two soundtracks and subtitles", "Programs that pick the wrong sound or drop the subtitles"],
          ["[prores.mov](/samples/test/prores.mov), 153 KB", "Apple ProRes, the kind that video editors save", "Uploads that promise to take any MOV"],
          ["[old-xvid.avi](/samples/test/old-xvid.avi), 132 KB", "MPEG-4 picture and MP3 sound, common around 2005", "Uploads that promise to take any AVI"],
          ["[cut-off.mp4](/samples/test/cut-off.mp4), 34 KB", "The first part of a file, so its index is missing", "Error messages. It cannot be opened, and your program should say so"],
        ],
      },
    },
    {
      heading: "Sample pictures",
      paragraphs: ["One frame of the same scene, saved in the ways that cause trouble."],
      table: {
        headers: ["File", "What is inside", "What it catches"],
        rows: [
          ["[progressive.jpg](/samples/test/progressive.jpg), 24 KB", "A JPG that appears in steps, from rough to sharp", "Small devices that only read simple JPGs"],
          ["[rotated-exif.jpg](/samples/test/rotated-exif.jpg), 25 KB", "Stored on its side with a note to turn it (EXIF orientation 6)", "Thumbnails that come out sideways"],
          ["[with-location.jpg](/samples/test/with-location.jpg), 25 KB", "Holds a place, the top of Mount Everest, with a date and a camera name", "Sites that give away where a photo was taken. [Remove photo metadata](/tools/remove-photo-metadata) clears it"],
          ["[cmyk.jpg](/samples/test/cmyk.jpg), 53 KB", "Print colours instead of screen colours", "Colours that turn wrong, and uploads that fail"],
          ["[really-a-png.jpg](/samples/test/really-a-png.jpg), 15 KB", "A PNG with the wrong ending", "Checks that trust the file name"],
          ["[transparent-16bit.png](/samples/test/transparent-16bit.png), 23 KB", "Soft see-through edges, 16 bits for each colour", "Black corners after converting to JPG"],
          ["[huge-12000x8000.png](/samples/test/huge-12000x8000.png), 21 KB", "96 million pixels in a tiny file", "Servers and phones that run out of memory"],
          ["[photo.avif](/samples/test/photo.avif), 5 KB", "AVIF, 800 × 450 pixels", "Programs that refuse newer pictures from the web"],
          ["[photo.heic](/samples/test/photo.heic), 8 KB", "HEIC, the kind of picture an iPhone takes, stored in one piece", "Browsers. [HEIC to JPG](/tools/heic-to-jpg) opens it"],
          ["[photo.jxl](/samples/test/photo.jxl), 16 KB", "JPEG XL, 800 × 450 pixels", "Browsers and programs that do not know it yet"],
          ["[animated.gif](/samples/test/animated.gif), 4 KB", "22 pictures in a loop, on a see-through background", "Converters that keep only the first picture"],
          ["[animated.png](/samples/test/animated.png), 6 KB", "The same loop as an animated PNG", "Programs that think every PNG stands still"],
          ["[animated.webp](/samples/test/animated.webp), 3 KB", "The same loop as an animated WebP", "Programs that think every WebP stands still"],
          ["[no-size.svg](/samples/test/no-size.svg), 1 KB", "A drawing that does not say how large it is", "Pictures of a surprising size. Chrome makes it 267 × 150 and Firefox 300 × 169"],
        ],
        caption: "huge-12000x8000.png needs almost 400 MB of memory when it is open. Close other programs first on an old computer.",
      },
    },
    {
      heading: "Sample sounds and subtitles",
      paragraphs: ["Short sounds, and one file of subtitles that looks fine until a program reads it."],
      table: {
        headers: ["File", "What is inside", "What it catches"],
        rows: [
          ["[no-header.mp3](/samples/test/no-header.mp3), 67 KB", "10 seconds at a changing bitrate, with no note of the length", "Wrong lengths. Chrome and Firefox say 17 seconds, Edge says 10"],
          ["[with-cover.mp3](/samples/test/with-cover.mp3), 34 KB", "Music with a cover picture, a title, and an artist", "Programs that take the cover for a video"],
          ["[studio-24bit-96khz.flac](/samples/test/studio-24bit-96khz.flac), 64 KB", "24-bit sound at 96 kHz", "Players and encoders made for 48 kHz"],
          ["[surround.m4a](/samples/test/surround.m4a), 14 KB", "Six channels with one beep each. The one for the subwoofer is very low", "Channels that go missing when surround becomes stereo"],
          ["[phone-8khz.wav](/samples/test/phone-8khz.wav), 31 KB", "One channel, 8 bits, 8 kHz, like an old telephone", "Code that expects 16 bits or two channels"],
          ["[voice-message.opus](/samples/test/voice-message.opus), 24 KB", "Opus in an Ogg file, like many voice messages", "Programs that only know MP3"],
          ["[no-length-sound.webm](/samples/test/no-length-sound.webm), 18 KB", "A Firefox recording of sound with no length and no index", "Players that show no time"],
          ["[old-encoding.srt](/samples/test/old-encoding.srt), 1 KB", "Subtitles with é, ß, and €, saved as older Windows programs did", "Letters that turn into question marks. [Convert subtitles](/tools/captions) reads them and saves UTF-8"],
        ],
      },
    },
    {
      heading: "What Chrome, Edge and Firefox did with them",
      paragraphs: ["We opened every video, picture, and sound in Chrome 159, Edge 159, and Firefox 162 on a Windows 11 laptop on 25 December 2026. Most of them simply work. These are the exceptions."],
      bullets: [
        "None of the three opens cut-off.mp4, old-xvid.avi, prores.mov, or photo.heic.",
        "Edge does not open photo.jxl. Chrome and Firefox do.",
        "Chrome and Edge find no length in no-length.webm. Firefox works it out by itself, but not for no-length-sound.webm.",
        "All three open really-a-png.jpg without a word, because they look at the content and not at the name.",
      ],
    },
    {
      heading: "Check that a file arrived unchanged",
      paragraphs: [
        "Some services quietly change what you upload. The list [SHA256SUMS.txt](/samples/test/SHA256SUMS.txt) holds a fingerprint of every file. Send a file through your service, make the fingerprint of the copy that comes out, and compare the two. If they differ, something on the way has touched the file.",
      ],
    },
  ],
  faqs: [
    {
      question: "May I use these files in my own project?",
      answer: "Yes. Cutmoor made every one of them. You may use, change, and share them, in private or at work, without asking and without naming us.",
    },
    {
      question: "Why are the files so small?",
      answer: "So that a set of tests stays quick and the files can live next to your code. The problems they show do not depend on the size: a video of 57 KB with a missing index fails in the same way as one of 2 GB.",
    },
    {
      question: "Is it safe to open the damaged file?",
      answer: "Yes. The file cut-off.mp4 is only the first part of a normal video. A good program says that it cannot open it. If yours freezes or shows nothing at all, you have found something to fix.",
    },
  ],
};
