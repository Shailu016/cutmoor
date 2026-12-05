import { ok, page } from "../page-kit";
import type { PageGroupText } from "../tool-pages";

const TESTED = "short test animations of a few seconds";
const GIF_COLORS = "A new palette of up to 256 colours is built for the result.";

export const pages: PageGroupText = {
  "gif-maker": page({
    title: "GIF maker: images to animated GIF, no upload",
    description: "Make an animated GIF from your own photos or screenshots. Set the order and the time per picture. Built in your browser with no upload or watermark.",
    thing: "picture",
    intro:
      "Turn a set of screenshots, photos, or drawings into one animated GIF. Put them in order, choose how long each one stays on screen, and pick a width. The GIF is built on your own device, with no watermark added and no upload.",
    steps: [
      ["Add your pictures", "Choose two or more JPG, PNG, WebP, or HEIC pictures. Move them up or down to set the order."],
      ["Set the timing", "Pick how long each picture shows, the width of the GIF, and whether it repeats."],
      ["Make and download", "Press Make GIF, watch the preview, and save the file."],
    ],
    faqs: [
      ["What happens to pictures of different sizes?", "The first picture sets the shape of the GIF. Other pictures are fitted inside it without stretching, which can leave empty edges."],
      ["Why does my photo look grainy?", "A GIF can only hold 256 colours at a time, so smooth skies and skin tones are drawn with a dotted pattern. Fewer colours is a limit of the format."],
      ["How can I make the file smaller?", "Choose a smaller width or use fewer pictures. You can also run the result through Compress GIF."],
    ],
    compat: { inputs: ok("JPG", "PNG", "WebP"), outputs: ok("Animated GIF"), codecs: GIF_COLORS, maxTested: TESTED, resolutions: "240 to 800 pixels wide, never wider than the first picture." },
  }),
  "crop-gif": page({
    title: "Crop a GIF online and keep the animation",
    description: "Drag a box over your animated GIF and cut every frame to it. The animation is kept. Runs in your browser, so the file is never uploaded.",
    thing: "GIF",
    intro:
      "Cut away the edges of an animated GIF while keeping it moving. Drag the box over the part you want, and the same area is cut from every frame. Useful for removing a screen recorder's borders or zooming in on one face, all on your own device.",
    steps: [
      ["Choose the GIF", "Drop an animated .gif file."],
      ["Drag the box", "Move the box and pull its corners until only the part you want is inside."],
      ["Crop and download", "Press Crop GIF and save the new file."],
    ],
    faqs: [
      ["Is the animation kept?", "Yes. Every frame is cut to the same box, so the animation plays as before, only smaller."],
      ["Will cropping make the file smaller?", "Usually, because there are fewer pixels in each frame. It depends on what was in the part you removed."],
      ["Can I crop to a square?", "Drag the corners until the size shown above the picture has equal width and height."],
    ],
    compat: { inputs: ok("Animated GIF"), outputs: ok("Animated GIF"), codecs: GIF_COLORS, maxTested: TESTED },
  }),
  "rotate-gif": page({
    title: "Rotate or flip a GIF online, no upload",
    description: "Rotate an animated GIF by 90, 180 or 270 degrees, or mirror it, and keep it moving. Everything happens in your browser.",
    thing: "GIF",
    intro:
      "Fix a GIF that is on its side or upside down, or mirror it for a new look. Pick a quarter turn, a half turn, or a mirror, and the whole animation is rebuilt that way on your device, with no upload and no watermark.",
    steps: [
      ["Choose the GIF", "Drop an animated .gif file."],
      ["Pick the change", "Choose a turn, and tick mirror or flip if you want them."],
      ["Apply and download", "Press Apply to GIF, check the preview, and save."],
    ],
    faqs: [
      ["Can I turn and mirror at the same time?", "Yes. The turn is applied first, then the mirror or flip you ticked."],
      ["Does rotating lower the quality?", "The frames are turned without scaling. A new colour palette is built, which can change colours very slightly."],
      ["Does it work for transparent GIFs?", "See-through areas are kept as see-through. Check the preview, because some palettes can change soft edges."],
    ],
    compat: { inputs: ok("Animated GIF"), outputs: ok("Animated GIF"), codecs: GIF_COLORS, maxTested: TESTED },
  }),
  "reverse-gif": page({
    title: "Reverse a GIF: play it backwards online",
    description: "Make an animated GIF play backwards, or forwards then backwards as a boomerang. Done in your browser with no upload.",
    thing: "GIF",
    intro:
      "Play an animated GIF backwards, or make a boomerang that runs forwards and then back again. A falling drink jumps back into the glass and a jump lands where it started. The new GIF is made on your own device.",
    steps: [
      ["Choose the GIF", "Drop an animated .gif file."],
      ["Pick the style", "Leave it plain to play backwards, or tick Boomerang."],
      ["Reverse and download", "Press Reverse GIF and save the result."],
    ],
    faqs: [
      ["Why is the boomerang file bigger?", "It holds every frame twice, once forwards and once backwards, so it is roughly double the length."],
      ["Is there a length limit?", "All frames are held in memory while reversing. Long or very large GIFs can fail, especially on phones."],
      ["Can I reverse a video instead?", "Yes. Use the Reverse video tool, which keeps video quality and sound far better than a GIF."],
    ],
    compat: { inputs: ok("Animated GIF"), outputs: ok("Animated GIF"), codecs: GIF_COLORS, maxTested: TESTED },
  }),
  "gif-speed": page({
    title: "Change GIF speed: faster or slower, no upload",
    description: "Speed up or slow down an animated GIF from a quarter to four times its speed. Processed on your device with no upload or watermark.",
    thing: "GIF",
    intro:
      "Make a slow GIF snappy, or slow a fast one down so people can follow it. Choose from a quarter speed to four times faster. The animation is retimed on your own device and saved as a new GIF.",
    steps: [
      ["Choose the GIF", "Drop an animated .gif file."],
      ["Pick a speed", "Values under 1 slow it down; values over 1 speed it up."],
      ["Change and download", "Press Change speed and watch the preview before saving."],
    ],
    faqs: [
      ["Why are frames dropped when I speed up?", "Browsers show very short GIF frames more slowly than asked, so the result is held to 50 frames a second and extra frames are left out."],
      ["Does slowing down make it smoother?", "No. The same pictures are shown for longer, so a very slow setting can look jerky."],
      ["Will the file size change?", "Speeding up can shrink the file when frames are dropped. Slowing down can repeat frames and make it a little larger."],
    ],
    compat: { inputs: ok("Animated GIF"), outputs: ok("Animated GIF"), codecs: GIF_COLORS, maxTested: TESTED },
  }),
  "gif-text": page({
    title: "Add text to a GIF online, no watermark",
    description: "Type a caption and place it on every frame of your animated GIF, in any language your device can type. Runs in your browser.",
    thing: "GIF",
    intro:
      "Write a caption across an animated GIF and keep it on screen for every frame. Choose the top, middle, or bottom, set how wide the words are, and pick a colour. The text is drawn by your browser, so emoji and many scripts work.",
    steps: [
      ["Choose the GIF", "Drop an animated .gif file."],
      ["Type and place", "Write your caption, pick its position, width, and colour."],
      ["Add and download", "Press Add text and save the captioned GIF."],
    ],
    faqs: [
      ["Which languages can I type?", "Anything your device has a font for, including Hindi, Arabic, and emoji, because the browser draws the words before they are placed on the GIF."],
      ["Can the text appear on only some frames?", "Not in this tool. The caption is shown for the whole animation."],
      ["How do I make the words easier to read?", "Keep the dark outline ticked and use a light colour, or make the text wider."],
    ],
    compat: { inputs: ok("Animated GIF"), outputs: ok("Animated GIF"), codecs: GIF_COLORS, maxTested: TESTED },
  }),
  "gif-to-frames": page({
    title: "Split a GIF into frames and download as PNG",
    description: "Take every frame out of an animated GIF as PNG pictures in one ZIP file. The GIF is read in your browser and never uploaded.",
    thing: "GIF",
    intro:
      "Pull every single frame out of an animated GIF as a separate PNG picture. They arrive numbered in order inside one ZIP file, ready for editing, for picking the perfect still, or for building a new animation. All of it happens on your device.",
    steps: [
      ["Choose the GIF", "Drop an animated .gif file."],
      ["Split it", "Press Split into frames. Each frame is saved as a PNG."],
      ["Download the ZIP", "Save the file and open it to find the numbered pictures."],
    ],
    faqs: [
      ["Why PNG and not JPG?", "PNG keeps each frame exactly as it was in the GIF, including see-through areas. JPG would blur edges and fill transparency."],
      ["How do I open the ZIP on a phone?", "Both iPhone Files and Android file managers can open ZIP files by tapping them."],
      ["Can I put the frames back together?", "Yes. Add them to the GIF maker in the same order and set the time per picture."],
    ],
    compat: { inputs: ok("Animated GIF"), outputs: ok("PNG frames in a ZIP"), codecs: "Frames are written as PNG and stored in the ZIP without further compression.", maxTested: TESTED },
  }),
  "animated-webp": page({
    title: "Animated WebP to GIF, and GIF to WebP",
    description: "Convert an animated WebP sticker to GIF, or a GIF to a smaller animated WebP. Conversion runs in your browser with no upload.",
    thing: "file",
    intro:
      "Turn an animated WebP, such as a chat sticker or a web animation, into a GIF that opens almost anywhere. Or go the other way and make a GIF into an animated WebP, which is often smaller. The conversion runs on your own device.",
    steps: [
      ["Choose the file", "Drop an animated .webp or a .gif."],
      ["Set quality", "For a GIF going to WebP, choose how much detail to keep."],
      ["Convert and download", "Press Convert. The other format comes out."],
    ],
    faqs: [
      ["Why does WebP to GIF fail in Safari?", "Reading the frames of an animated WebP needs a browser feature that Safari does not offer yet. Use Chrome, Edge, or Firefox for that direction."],
      ["Is WebP smaller than GIF?", "Often, especially for photographic animations, but not always. Compare the two sizes shown after converting."],
      ["Is quality lost?", "A GIF holds only 256 colours, so converting a colourful WebP to GIF can show dots and banding."],
    ],
    compat: {
      inputs: ok("Animated GIF", "Animated WebP"),
      outputs: ok("Animated WebP", "Animated GIF"),
      codecs: "libwebp for WebP output; a new 256-colour palette for GIF output.",
      maxTested: TESTED,
      limitations: ["WebP to GIF needs the browser's image decoder, which Safari lacks.", "Animated WebP input is limited to 600 frames."],
    },
  }),
  "apng-converter": page({
    title: "APNG converter: GIF to animated PNG and back",
    description: "Turn a GIF into an animated PNG, or an APNG into a GIF that plays almost anywhere. Processed in your browser, never uploaded.",
    thing: "file",
    intro:
      "Convert a GIF into an animated PNG, which can hold millions of colours and smoother edges, or turn an APNG back into a GIF for apps that do not play it. Drop either file and the other comes out, made on your own device.",
    steps: [
      ["Choose the file", "Drop a .gif or an animated .png."],
      ["Convert", "Press Convert. A GIF becomes an APNG and an APNG becomes a GIF."],
      ["Download", "Save the result and check that it plays where you need it."],
    ],
    faqs: [
      ["Will converting a GIF to APNG improve how it looks?", "No. The colours already lost in the GIF do not come back. APNG only avoids losing more."],
      ["Why does my APNG show only one picture?", "Some apps and older programs read only the first frame of a PNG. Convert it to GIF for those."],
      ["Which is smaller?", "It depends on the pictures. APNG files are often larger than GIFs for the same animation."],
    ],
    compat: { inputs: ok("Animated GIF", "APNG"), outputs: ok("APNG", "Animated GIF"), codecs: "APNG is lossless; GIF output uses a new 256-colour palette.", maxTested: TESTED },
  }),
};
