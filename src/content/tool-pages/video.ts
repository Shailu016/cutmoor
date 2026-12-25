import { ok, page } from "../page-kit";
import type { PageGroupText } from "../tool-pages";

const CODECS = "H.264 video and AAC sound in an MP4 file.";
const VIDEO_IN = ok("MP4 (H.264)", "WebM (VP8)");
const BASE = { inputs: VIDEO_IN, outputs: ok("MP4 (H.264 + AAC)"), codecs: CODECS };

export const pages: PageGroupText = {
  "fix-webm": page({
    title: "Fix WebM duration: repair files you cannot seek",
    description: "Screen recording shows no length, or will not skip ahead? Add the missing duration and index to a WebM or MKV without re-encoding. Nothing is uploaded.",
    intro: "Recordings made in a browser often do not say how long they are. The player shows no time, or a wrong one, and jumping ahead does not work. This tool copies the picture and sound into a new file that has its length and an index. Nothing is encoded again, so the quality stays exactly the same.",
    steps: [
      ["Choose the recording", "Drop a WebM or MKV file. The page shows the length, picture, and sound it finds inside."],
      ["Repair the file", "Press the button. The picture and sound are copied across, and the length and index are written."],
      ["Check it and download", "Jump to the middle in the preview, then save the new file."],
    ],
    faqs: [
      ["Why does my WebM have no duration?", "The browser writes the file while it records, and the length belongs at the very start, before anyone knows how long the recording will be. Firefox never goes back to fill it in. Chrome and Edge do not when the recording site saves in small pieces."],
      ["Does the repair lower the quality?", "No. The picture and sound are copied as they are. We compared 28 recordings from Chrome, Edge, and Firefox before and after, and every picture and every moment of sound was identical."],
      ["Can it save a recording that stopped in a crash?", "Yes, if the beginning of the file is there. Everything up to the point where it stops is kept. A file with a missing beginning cannot be read by any tool like this one."],
      ["Can I turn the recording into an MP4 instead?", "Use Convert video. It opens recordings without a length too, but it has to encode the picture again, which takes longer and costs a little quality."],
    ],
    compat: {
      inputs: ok("WebM (VP8, VP9 or AV1)", "MKV (H.264)", "WebM with sound only"),
      outputs: ok("WebM", "MKV, for H.264 video"),
      codecs: "Nothing is encoded. The picture and sound are copied as they are.",
      resolutions: "The picture size and the frame rate do not change.",
      metadata: "Titles and tags are not copied.",
      limitations: ["One picture track and one sound track are kept. Subtitles, chapters, and extra tracks are left out."],
    },
  }),
  "codec-test": page({
    title: "Browser codec test: AV1, HEVC, VP9, H.264 support",
    description: "See which video, sound and picture formats your browser can play, make and record: AV1, HEVC, VP9, H.264, Opus, AAC, AVIF, HEIC and more. Instant results.",
    intro: "Open this page in any browser to see what it can play, create, and record on the device in front of you. The answers come from the browser itself, at the moment you open the page, so they include your graphics chip and the formats your system adds. Copy the results to paste them into a bug report.",
    steps: [
      ["Open the page", "The test runs by itself and takes about a second. There is nothing to install and no file to choose."],
      ["Read the tables", "Plays means the browser can show the format. Makes means a web page can create it. Records means your camera or screen can be saved in it."],
      ["Copy the results", "Press the button to get everything as text, with the name and version of your browser."],
    ],
    faqs: [
      ["What does Maybe mean?", "The browser knows the format, but it will not promise that a file plays until it has seen the file. In most cases it does play."],
      ["Why does HEVC work in one browser and not in another?", "Browsers leave HEVC to the graphics chip or the operating system. The same version of Chrome can say Yes on one computer and No on another, so test the device you care about."],
      ["Does Yes mean every file of that kind will play?", "No. The test asks about 1920 × 1080 at 30 pictures a second. A 4K, 10-bit, or damaged file can still fail in a browser that says Yes."],
      ["Are my results sent anywhere?", "No. Your browser answers the questions and this page shows the answers. The copy button puts them on your clipboard and nowhere else."],
    ],
    compat: {
      inputs: ok("No file needed"),
      outputs: ok("Tables on the page", "Plain text to copy"),
      codecs: "Nothing is encoded. The browser is asked what it supports.",
      resolutions: "Video is asked about at 1920 × 1080 and 30 pictures a second.",
      metadata: "The copied text names your browser and its version.",
      limitations: ["Pictures are tested by opening a tiny real file of each kind. Video and sound answers are what the browser says about itself."],
    },
  }),
  "crop-video": page({
    title: "Crop a video online: cut the edges, no upload",
    description: "Drag a box over your video and cut away everything outside it. Remove black bars or zoom in on one part. Runs in your browser with no upload.",
    intro: "Cut a video down to exactly the part you want. Drag the box over the picture to remove black bars, a screen recorder's borders, or anything at the edges. Any shape is allowed, and the work is done on your own device.",
    steps: [["Choose the video", "Drop a video file. The first frame appears with a box on it."], ["Set the box", "Move it and pull the corners until only what you want is inside."], ["Crop and download", "Press Crop video, check the preview, and save."]],
    faqs: [
      ["Can I crop to 9:16 or another fixed shape?", "This tool lets you draw any shape. For ready-made social shapes, use Resize for social, which offers them as presets."],
      ["Does cropping lower the quality?", "The video has to be encoded again, which costs a little detail. The kept area is not scaled up or down."],
      ["Why are the numbers always even?", "The MP4 format used here needs an even width and height, so an odd size is rounded down by one pixel."],
    ],
    compat: BASE,
  }),
  "add-text-to-video": page({
    title: "Add text to a video online, no watermark",
    description: "Type a title or caption onto your video, choose where it goes and when it shows. Works with many languages and emoji, in your browser.",
    intro: "Put a title, a name, or a short message on your video and choose when it appears and disappears. The words are drawn by your browser, so many languages and emoji work, then burned into the picture on your own device.",
    steps: [["Choose the video", "Drop a video file."], ["Write and time it", "Type the words, pick position, size and colour, and set the start and end seconds."], ["Add and download", "Press Add text and save the new video."]],
    faqs: [
      ["Can I add several texts at different times?", "One at a time. Add the first, download it, then run that file through the tool again for the next."],
      ["Can I remove the text later?", "No. It becomes part of the picture, so keep your original file."],
      ["Is this the same as automatic captions?", "No. You type these words yourself. For captions made from speech, use Auto captions."],
    ],
    compat: BASE,
  }),
  "video-volume": page({
    title: "Increase or lower video volume, no upload",
    description: "Make the sound of a video louder or quieter, from 25% to 300%. The picture is copied as it is when the format allows. Runs in your browser.",
    intro: "Fix a video that is too quiet to hear or too loud to bear. Pick a new level from a quarter to three times the original. For common formats the picture is copied untouched, so only the sound changes, and it all happens on your device.",
    steps: [["Choose the video", "Drop a video that has sound."], ["Pick a level", "Under 100% is quieter, over 100% is louder."], ["Change and download", "Press Change volume and listen to the result."]],
    faqs: [
      ["Will very loud settings distort?", "A limiter holds the peaks back, but at 200% or 300% noise rises too and the sound can seem squashed."],
      ["Does the picture lose quality?", "Not for MP4, MOV, M4V or MKV, where it is copied. Other formats are encoded again as MP4."],
      ["Can I remove the sound completely?", "Use the Mute video tool, which removes the soundtrack from the file."],
    ],
    compat: { ...BASE, outputs: ok("MP4 (H.264 + AAC)"), resolutions: "The picture size is not changed." },
  }),
  "video-filters": page({
    title: "Video filters: brightness, contrast and colour",
    description: "Brighten a dark video, add contrast, change colour strength, or make it black and white or sepia. Processed in your browser with no upload.",
    intro: "Rescue footage that came out dark or flat. Move the brightness, contrast, and colour sliders, or switch to black and white or sepia. The whole video is adjusted evenly on your own device and saved as a new MP4.",
    steps: [["Choose the video", "Drop a video file."], ["Adjust", "Move the sliders or pick a look."], ["Apply and compare", "Press Apply to video, watch the preview, and change the settings if needed."]],
    faqs: [
      ["Can I see the change before processing?", "Not live. The result preview appears after the video is processed, so try a short clip first for long videos."],
      ["Can brightening recover a black scene?", "Only partly. Detail that the camera did not record cannot be brought back, and noise becomes more visible."],
      ["Can I filter only part of the video?", "No. Trim the part out first, adjust it, then join the pieces with Merge videos."],
    ],
    compat: BASE,
  }),
  "fade-video": page({
    title: "Fade a video in or out online, no upload",
    description: "Add a fade in at the start and a fade out at the end of a video, with the sound fading too. Black or white, done in your browser.",
    intro: "Give a clip a soft opening and a clean ending instead of a hard cut. Choose fade in, fade out, or both, how long it lasts, and whether it fades through black or white. The sound fades with the picture, on your own device.",
    steps: [["Choose the video", "Drop a video file."], ["Set the fade", "Tick in and out, pick the length and colour."], ["Add and download", "Press Add fade and save the result."]],
    faqs: [
      ["Does the sound fade too?", "Yes. When the video has sound, it fades over the same time as the picture."],
      ["What if my clip is very short?", "Each fade is limited to half the clip, so the two never overlap."],
      ["Can I crossfade between two videos?", "Not with this tool. It only fades the start and end of one video."],
    ],
    compat: BASE,
  }),
  "change-fps": page({
    title: "Change video frame rate (FPS) online",
    description: "Convert a video to 12, 15, 24, 25, 30, 50 or 60 frames per second. Length and speed stay the same. Runs in your browser with no upload.",
    intro: "Match a video to what a platform or project expects. Pick a new number of frames per second and the video is re-timed without changing how long it plays. Lowering it can also make a smaller file, all on your own device.",
    steps: [["Choose the video", "Drop a video file."], ["Pick the frame rate", "Choose from 12 to 60 frames per second."], ["Change and download", "Press Change frame rate and save."]],
    faqs: [
      ["Will 60 FPS make my video smoother?", "No. Frames are repeated to fill the gaps. This tool does not invent new in-between pictures."],
      ["Does the video play faster or slower?", "No. The length stays the same. Use Video speed to change that."],
      ["Will a lower frame rate shrink the file?", "Often, though the saving depends on the content. Compress video gives more control over size."],
    ],
    compat: BASE,
  }),
  "video-to-frames": page({
    title: "Video to images: export frames as JPG or PNG",
    description: "Save frames from a video as JPG or PNG pictures in one ZIP: every few seconds, every second, or every frame. No upload.",
    intro: "Turn a video into a folder of still pictures. Take one every five seconds for a contact sheet, one each second, or every single frame of a short clip. They arrive numbered in a ZIP file, made on your own device.",
    steps: [["Choose the video", "Drop a video file."], ["Pick frames and format", "Choose how often to take a picture, and JPG or PNG."], ["Export and download", "Press Export frames and save the ZIP."]],
    faqs: [
      ["Why is there a limit of 900 pictures?", "They are all held in memory until the ZIP is made. For longer videos, choose fewer frames or trim first."],
      ["JPG or PNG?", "JPG files are much smaller. PNG avoids extra compression loss but can make a very large ZIP."],
      ["I only need one picture. Is there an easier way?", "Yes. The frame extractor lets you pick the exact moment and saves that single picture."],
    ],
    compat: { ...BASE, outputs: ok("JPG frames in a ZIP", "PNG frames in a ZIP"), codecs: "Pictures are stored in the ZIP without further compression." },
  }),
  "side-by-side-video": page({
    title: "Side-by-side video maker: combine two videos",
    description: "Play two videos at once, left and right or top and bottom, and choose whose sound to keep. Made in your browser with no upload.",
    intro: "Compare before and after, or show a reaction next to the original. Two videos are scaled to match and placed left and right or one above the other. Keep either soundtrack, both, or none, with everything done on your device.",
    steps: [["Add two videos", "Choose both files. The first goes left or on top."], ["Set the layout", "Pick the arrangement and the sound."], ["Join and download", "Press Join side by side and save."]],
    faqs: [
      ["What if one video is shorter?", "Its last picture stays on screen until the longer one ends, unless you tick the option to stop at the shorter one."],
      ["Can I combine more than two?", "Not in one step. You can join two, then run the result with a third."],
      ["Why is the result limited in size?", "The shared edge is held to 720 pixels so the job fits in browser memory."],
    ],
    compat: { ...BASE, resolutions: "The shared height or width is at most 720 pixels. Output runs at 30 frames a second." },
  }),
  "picture-in-picture": page({
    title: "Picture-in-picture video maker, no upload",
    description: "Place a small video in the corner of a bigger one, for a facecam or reaction. Choose corner, size and sound. Runs in your browser.",
    intro: "Add your face to a screen recording, or a reaction to any clip. The second video sits in the corner you choose at the size you like, while the main one fills the screen. It is combined on your own device.",
    steps: [["Add two videos", "Choose the main video first, then the small one."], ["Place it", "Pick a corner, the width, and which sound to keep."], ["Make and download", "Press Make picture-in-picture and save."]],
    faqs: [
      ["How long is the result?", "As long as the main video. A shorter inset disappears when it ends; a longer one is cut off."],
      ["Can I move the small video during playback?", "No. It stays in the chosen corner throughout."],
      ["Can both sounds play?", "Yes. Choose Both and the two soundtracks are mixed together."],
    ],
    compat: BASE,
  }),
  "blur-video": page({
    title: "Blur part of a video: pixelate or black box",
    description: "Hide a number plate, name or password in one area of a video with blur, pixels or a black box. Done in your browser, never uploaded.",
    intro: "Cover something private before you share a video: a name on screen, a number, or a corner of a room. Put the box over it and choose blur, pixels, or a solid black box. The footage is processed only on your own device.",
    steps: [["Choose the video", "Drop a video file."], ["Cover the area", "Move the box over what to hide and choose how."], ["Apply and check", "Press Hide this area, then watch the whole result before sharing."]],
    faqs: [
      ["Does the box follow a moving face?", "No. It stays in one place for the whole video. For moving subjects, make the box large enough to cover everywhere they go."],
      ["Is blur safe for passwords?", "Do not rely on it. Blurred or pixelated text can sometimes be worked out. Use the black box for anything secret."],
      ["Can I hide two areas?", "Run the result through the tool again with the box in the second place."],
    ],
    compat: BASE,
  }),
  "freeze-frame": page({
    title: "Freeze frame: pause a moment in a video",
    description: "Hold one moment of a video still for a few seconds, then carry on playing. Great for highlights and endings. Runs in your browser.",
    intro: "Stop the action on the moment that matters: a goal, a face, or the last line. Choose the second to freeze and how long to hold it. The picture stands still in silence and then the video carries on, made on your device.",
    steps: [["Choose the video", "Drop a video file."], ["Pick the moment", "Enter the second to freeze at and how long to hold."], ["Add and download", "Press Add freeze frame and save."]],
    faqs: [
      ["What happens to the sound during the freeze?", "It is silent while the picture is held, then continues from where it stopped, so it stays in step."],
      ["How do I find the right second?", "Play the preview and read the time at the moment you want."],
      ["Can I just save the frozen picture?", "Use the frame extractor to save a single still image."],
    ],
    compat: BASE,
  }),
};
