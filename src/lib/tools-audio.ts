import type { ToolDef } from "./tools";

const PRIVACY_ANSWER =
  "No. FFmpeg, the same open-source engine desktop editors use, runs inside the page as WebAssembly. Your file is read from your disk and the result is saved back to it. The page downloads the engine once, but your sound is never sent anywhere.";

const INPUT_STEP = { name: "Choose the file", text: "Drop an MP3, WAV, M4A, FLAC, or OGG file, or a video to use its sound." };

/** The sound tools: cut, convert, shrink, and change how a recording sounds. Same shape as the entries in tools.ts. */
export const AUDIO_TOOLS: ToolDef[] = [
  {
    slug: "audio-cutter",
    kind: "audio",
    name: "MP3 cutter",
    short: "Cut a song or recording to the part you want.",
    title: "MP3 cutter: trim audio online with fade, no upload",
    description:
      "Cut MP3, WAV, M4A, and FLAC on a waveform, play the part you chose, and add a fade. Make a ringtone in your browser, with no upload.",
    intro:
      "Drag the two handles on the waveform to the part you want, press play to hear exactly that part, and save it. Add a soft fade in or fade out so it does not start or stop abruptly. The cut is accurate to the tenth of a second, and it happens on your device: the file is never uploaded.",
    icon: "audio-cut",
    accent: "violet",
    keywords: ["mp3 cutter", "cut audio online", "trim mp3", "audio trimmer", "ringtone maker", "cut song"],
    steps: [
      INPUT_STEP,
      { name: "Choose the part", text: "Drag the start and end handles on the waveform, or type exact times such as 0:42.5. Press play to hear the part you keep." },
      { name: "Fade and save", text: "Add a fade in or out if you like, choose MP3, M4A, WAV, FLAC, or OGG, and download the cut." },
    ],
    faqs: [
      {
        question: "How do I make a ringtone from a song?",
        answer:
          "Choose the song, drag the handles around the 20 to 30 seconds you want, add a 1 or 2 second fade out, and save. Android takes MP3. For an iPhone, save as M4A and rename the file to end in .m4r before adding it with Finder or iTunes.",
      },
      {
        question: "Does cutting lower the sound quality?",
        answer:
          "Saving as MP3, M4A, or OGG encodes the sound once more, which at 192 kbps or higher is very hard to hear. Choose WAV or FLAC if you need no further loss, for example when you will edit the clip again.",
      },
      {
        question: "Why is there no waveform for my file?",
        answer:
          "The picture needs the browser to decode the whole file in memory, so very large or long files (over about 60 MB or 30 minutes) skip it. Type the start and end times instead; the cut works the same way.",
      },
      { question: "Is my audio uploaded?", answer: PRIVACY_ANSWER },
    ],
    related: ["audio-converter", "join-audio", "change-volume"],
  },
  {
    slug: "audio-converter",
    kind: "audio",
    name: "Audio converter",
    short: "Turn any sound file into MP3, M4A, WAV, FLAC, or OGG.",
    title: "Audio converter: MP3, WAV, M4A, FLAC, and OGG online",
    description:
      "Convert audio between MP3, WAV, M4A, FLAC, and OGG, or take the sound from a video. Runs in your browser, so recordings are never uploaded.",
    intro:
      "Convert a WAV recording to a small MP3, an M4A voice memo to MP3 for an older player, or an MP3 to WAV for an editor that wants it. Drop a video and you get its soundtrack. Pick the format and quality, and the conversion runs on your device instead of on someone else's server.",
    icon: "audio-convert",
    accent: "sky",
    keywords: ["audio converter", "wav to mp3", "m4a to mp3", "mp3 to wav", "flac to mp3", "convert audio online"],
    steps: [
      INPUT_STEP,
      { name: "Pick the format", text: "MP3 plays everywhere, M4A is smaller at the same quality, WAV and FLAC are lossless, OGG suits games." },
      { name: "Convert and download", text: "Choose a bitrate for MP3, M4A, or OGG and save. The new file keeps the original name with the new extension." },
    ],
    faqs: [
      {
        question: "Which format should I choose?",
        answer:
          "MP3 if you are unsure, because every phone, car, and app plays it. M4A gives the same quality in a slightly smaller file. WAV or FLAC when an editor or a print master needs every detail; FLAC is about half the size of WAV.",
      },
      {
        question: "Will converting MP3 to WAV improve the quality?",
        answer:
          "No. The file gets bigger but the detail MP3 removed does not come back. Convert to WAV only when a program requires WAV. To keep the best quality, convert from the original recording, not from an MP3 copy.",
      },
      {
        question: "Can I convert Opus or WMA files?",
        answer:
          "Yes as input: Opus, WMA, AIFF, and most other formats FFmpeg reads can be converted into one of the five outputs. Opus is not offered as an output, because its encoder fails in the browser build of FFmpeg.",
      },
      { question: "Is my audio uploaded?", answer: PRIVACY_ANSWER },
    ],
    related: ["compress-audio", "audio-cutter", "audio"],
  },
  {
    slug: "compress-audio",
    kind: "audio",
    name: "Compress audio",
    short: "Make a recording or song file smaller to send.",
    title: "Compress audio: shrink MP3, WAV, and M4A files online",
    description:
      "Make MP3, WAV, and M4A files smaller with a lower bitrate or mono, and see the new size first. Runs in your browser with no upload.",
    intro:
      "A one-hour WAV recording can pass 600 MB; as a 64 kbps mono MP3 it is under 30 MB and still clear for speech. Choose a bitrate, see the expected size, and compress on your device. Good for emailing a lecture, sending a voice note, or fitting a podcast under an upload limit.",
    icon: "audio-compress",
    accent: "lime",
    keywords: ["compress audio", "reduce mp3 size", "compress wav", "make audio file smaller", "audio compressor"],
    steps: [
      INPUT_STEP,
      { name: "Choose how small", text: "Pick a bitrate from 32 to 160 kbps and tick Mono for speech. The page shows the size to expect." },
      { name: "Compress and download", text: "Save as MP3, M4A, or OGG. If a setting would not make the file smaller, the page tells you first." },
    ],
    faqs: [
      {
        question: "What bitrate should I use for a podcast or lecture?",
        answer:
          "64 kbps mono sounds clear for one voice and is about 29 MB an hour. 96 kbps stereo suits a podcast with music. Use 128 kbps or more for music you want to enjoy.",
      },
      {
        question: "Why did my MP3 not get smaller?",
        answer:
          "An MP3 that is already at a low bitrate cannot shrink much more without sounding worse. Choose a bitrate lower than the original, or switch to mono. The estimate on the page shows when a setting would not help.",
      },
      {
        question: "What does mono do?",
        answer:
          "Mono mixes the left and right channels into one, which halves the data needed for the same quality. Voices sound the same; music loses its sense of space.",
      },
      { question: "Is my audio uploaded?", answer: PRIVACY_ANSWER },
    ],
    related: ["audio-converter", "remove-silence", "compress"],
  },
  {
    slug: "change-volume",
    kind: "audio",
    name: "Change volume",
    short: "Make audio louder or quieter, or even out its loudness.",
    title: "Increase audio volume online, or normalize loudness",
    description:
      "Make audio louder or quieter by up to 20 dB with a limiter that stops crackling, or normalize it to -14 LUFS. In your browser, no upload.",
    intro:
      "Boost a recording that came out too quiet, turn down one that is too loud, or normalize a set of files so they all play at the same level. Boosts pass through a limiter so the loudest moments do not distort. Normalizing uses the EBU R128 loudness measure that streaming services use. Everything runs on your device.",
    icon: "volume",
    accent: "gold",
    keywords: ["increase audio volume", "make mp3 louder", "normalize audio", "volume booster", "reduce audio volume"],
    steps: [
      INPUT_STEP,
      { name: "Choose how", text: "Pick Louder or quieter and move the slider, or pick Even out and choose a loudness target." },
      { name: "Save", text: "Choose the output format and download. Play it back to check; you can run it again on the result." },
    ],
    faqs: [
      {
        question: "How much louder is +6 dB?",
        answer:
          "About twice as loud to the ear, and +10 dB sounds roughly twice as loud again. Start with +6 dB for a quiet voice recording. The limiter keeps peaks below clipping, so a big boost sounds compressed rather than crackly.",
      },
      {
        question: "What does normalize do, and which target should I pick?",
        answer:
          "It measures how loud the file feels and moves it toward a standard level; speech with sharp peaks can finish 1 to 2 LU under it. -14 LUFS matches Spotify and YouTube, -16 LUFS is common for podcasts, and -23 LUFS is the broadcast standard for TV and radio in Europe.",
      },
      {
        question: "Can it fix a recording that is distorted?",
        answer:
          "No. If the original recording clipped, lowering the volume makes it quieter but the distortion stays. Volume changes help with recordings that are clean but too quiet or too loud.",
      },
      { question: "Is my audio uploaded?", answer: PRIVACY_ANSWER },
    ],
    related: ["remove-silence", "compress-audio", "audio-converter"],
  },
  {
    slug: "audio-speed",
    kind: "audio",
    name: "Audio speed changer",
    short: "Speed up or slow down audio, with or without pitch.",
    title: "Change audio speed online: faster or slower, keep pitch",
    description:
      "Speed up or slow down audio from 0.25x to 4x. Keep voices natural, or let the pitch move for nightcore and slowed edits. No upload.",
    intro:
      "Listen to a lecture at 1.5x, slow a song down to learn a guitar part, or make a sped-up or slowed version for a video. With Keep the pitch on, only the pace changes and voices sound normal. Turn it off and the pitch rises or falls with the speed, like a record. The file is processed on your device.",
    icon: "audio-speed",
    accent: "rose",
    keywords: ["change audio speed", "speed up audio", "slow down audio", "nightcore maker", "slowed audio", "audio tempo changer"],
    steps: [
      INPUT_STEP,
      { name: "Pick the speed", text: "Tap a common speed or use the slider for anything from 0.25x to 4x. The new length is shown." },
      { name: "Choose the pitch and save", text: "Keep the pitch for natural voices, or turn it off for a tape-style effect, then download." },
    ],
    faqs: [
      {
        question: "How do I make a sped-up or nightcore version of a song?",
        answer:
          "Set the speed to around 1.25x to 1.35x and turn Keep the pitch off, so the voice rises with the tempo. For a slowed version, use around 0.8x to 0.85x with Keep the pitch off.",
      },
      {
        question: "Will speech sound robotic at 2x?",
        answer:
          "Speech stays clear up to about 2x with Keep the pitch on. Beyond that, the stretching becomes audible. Music tolerates smaller changes better than large ones.",
      },
      {
        question: "Can I change the speed of a video's sound?",
        answer:
          "This tool saves sound only. To change the speed of a video with its picture, use the Video speed tool, which changes both together.",
      },
      { question: "Is my audio uploaded?", answer: PRIVACY_ANSWER },
    ],
    related: ["change-pitch", "reverse-audio", "video-speed"],
  },
  {
    slug: "change-pitch",
    kind: "audio",
    name: "Pitch changer",
    short: "Move a song up or down in key, same length.",
    title: "Change the pitch of audio online, keep the tempo",
    description:
      "Shift a song or voice up or down by up to 12 semitones without changing its speed or length. Runs in your browser, no upload.",
    intro:
      "Move a backing track into a key that suits your voice, tune a song to match your instrument, or make a voice deeper or higher for fun. The length and tempo stay the same; only the pitch moves. Changes are in semitones, one piano key each, up to a full octave either way. Nothing is uploaded.",
    icon: "pitch",
    accent: "peach",
    keywords: ["change pitch", "pitch shifter", "change key of song", "transpose audio", "voice pitch changer"],
    steps: [
      INPUT_STEP,
      { name: "Choose the shift", text: "Drag the slider or tap a common change. +2 is one whole tone up, -12 is an octave down." },
      { name: "Save", text: "Pick the output format and download. The new file plays at the same speed and length as the original." },
    ],
    faqs: [
      {
        question: "How many semitones should I move a song to sing it?",
        answer:
          "Try 1 to 3 semitones down if the high notes are out of reach, or up if the song sits too low. Each semitone is one piano key; 12 is a whole octave.",
      },
      {
        question: "Does changing the pitch change the speed?",
        answer:
          "No. The tool shifts the pitch and then stretches the sound back to its original length, so the tempo and duration stay the same. Use the Audio speed changer to change both together.",
      },
      {
        question: "Why do big changes sound artificial?",
        answer:
          "Moving a voice by many semitones also moves its natural tone, so it can sound like a chipmunk or a robot. Changes of up to 3 semitones sound the most natural.",
      },
      { question: "Is my audio uploaded?", answer: PRIVACY_ANSWER },
    ],
    related: ["audio-speed", "audio-cutter", "audio-converter"],
  },
  {
    slug: "reverse-audio",
    kind: "audio",
    name: "Reverse audio",
    short: "Play a sound backwards and save it.",
    title: "Reverse audio online: play MP3 or WAV backwards",
    description:
      "Reverse an MP3, WAV, or voice recording so it plays from the end to the start. For effects and hidden messages. In your browser, no upload.",
    intro:
      "Turn a recording around so it plays backwards, from the last moment to the first. Use it for reverse cymbal swells, spooky voices, the backwards singing challenge, or checking a song for backmasking. The whole sound has to sit in memory to be reversed, so files are limited to 20 minutes. It all runs on your device.",
    icon: "audio-reverse",
    accent: "mint",
    keywords: ["reverse audio", "reverse mp3", "play audio backwards", "reverse song", "backwards audio"],
    steps: [
      INPUT_STEP,
      { name: "Pick the format", text: "Choose MP3, M4A, WAV, FLAC, or OGG for the reversed file." },
      { name: "Reverse and download", text: "Press Reverse audio. Short clips take a few seconds; the result plays in the page before you save it." },
    ],
    faqs: [
      {
        question: "How do I do the reverse singing challenge?",
        answer:
          "Record a short phrase, reverse it here, and listen. Then learn to sing what you hear, record that, and reverse your recording. If it worked, the original phrase comes back, a little wobbly.",
      },
      {
        question: "Why is there a 20 minute limit?",
        answer:
          "The last moment has to be known before the first moment of the output can be written, so the whole sound is held in memory. Twenty minutes is roughly 460 MB of samples, which is about as much as a browser tab can hold safely. Cut a shorter part first if needed.",
      },
      {
        question: "Can I reverse only part of a song?",
        answer:
          "Cut the part out first with the MP3 cutter, reverse it here, and then join it back with the Join audio tool if you want it inside the song.",
      },
      { question: "Is my audio uploaded?", answer: PRIVACY_ANSWER },
    ],
    related: ["audio-cutter", "join-audio", "reverse-video"],
  },
  {
    slug: "join-audio",
    kind: "audio",
    name: "Join audio",
    short: "Put several sound files together into one.",
    title: "Join audio files online: merge MP3s with crossfade",
    description:
      "Merge MP3, WAV, M4A, and other audio files into one track in your order, back to back or with a crossfade. In your browser, no upload.",
    intro:
      "Combine voice notes, chapters of an audiobook, or songs for a mix into one file. Drop up to 20 files, put them in order, and choose whether each one starts right after the last or blends in with a crossfade of 1 to 5 seconds. Files of different formats and quality are matched automatically. Your files never leave your device.",
    icon: "audio-join",
    accent: "sky",
    keywords: ["join audio", "merge mp3", "combine audio files", "audio joiner", "merge songs", "crossfade audio"],
    steps: [
      { name: "Choose the files", text: "Drop two or more sound files, up to 20. MP3, WAV, M4A, FLAC, OGG, and videos all work together." },
      { name: "Put them in order", text: "Use the arrows to move a file up or down. Choose a crossfade if you want the joins to blend." },
      { name: "Join and download", text: "Pick the output format and save one file with everything in it." },
    ],
    faqs: [
      {
        question: "Can I join files in different formats?",
        answer:
          "Yes. Each file is brought to the same sample rate and to stereo before joining, so an M4A voice memo and a WAV recording join cleanly into one MP3 or any other output format.",
      },
      {
        question: "What does crossfade do?",
        answer:
          "It overlaps the end of one file with the start of the next for the time you choose, fading one out as the other fades in, like a DJ mix. The result is shorter than the files added together by that overlap at each join.",
      },
      {
        question: "Is there a limit on how many files I can join?",
        answer:
          "Up to 20 files at once. Long results need more memory, so on a phone keep the total under about an hour. Join the result with more files in a second pass if you need a longer track.",
      },
      { question: "Is my audio uploaded?", answer: PRIVACY_ANSWER },
    ],
    related: ["audio-cutter", "audio-converter", "merge-videos"],
  },
  {
    slug: "remove-silence",
    kind: "audio",
    name: "Remove silence",
    short: "Shorten long pauses in speech recordings.",
    title: "Remove silence from audio: cut pauses automatically",
    description:
      "Shorten long pauses in podcasts, lectures, and voice notes automatically, keeping a natural breath. Runs in your browser with no upload.",
    intro:
      "Recordings of people talking are full of gaps: thinking pauses, dead air before the start, silence while someone looks for a slide. This tool finds pauses longer than the length you choose and shortens them, leaving a natural breath so speech does not sound rushed. It works on your device, so private interviews stay private.",
    icon: "silence",
    accent: "gold",
    keywords: ["remove silence from audio", "cut pauses", "silence remover", "trim dead air", "shorten podcast"],
    steps: [
      INPUT_STEP,
      { name: "Set what counts as silence", text: "Pick Quiet room, Normal, or Noisy background, and which pauses to shorten, for example anything over 1 second." },
      { name: "Remove and download", text: "Choose how much of each pause to keep, then save. Play it back to check nothing was clipped." },
    ],
    faqs: [
      {
        question: "Words at the start of sentences got cut off. What should I change?",
        answer:
          "Choose Quiet room, so only very quiet parts count as silence, and keep 0.3 or 0.6 seconds of each pause. Soft first syllables are then left alone.",
      },
      {
        question: "Hardly anything was removed. Why?",
        answer:
          "Background hum or room noise is louder than the silence setting, so the pauses do not count as silent. Choose Noisy background, or shorten pauses over 0.5 seconds instead of 1 second.",
      },
      {
        question: "Does it work on music?",
        answer:
          "It is made for speech. Music with quiet passages can have those passages shortened, which changes the song. For music, use the MP3 cutter to trim silence at the start and end instead.",
      },
      { question: "Is my audio uploaded?", answer: PRIVACY_ANSWER },
    ],
    related: ["change-volume", "compress-audio", "audio-cutter"],
  },
];
