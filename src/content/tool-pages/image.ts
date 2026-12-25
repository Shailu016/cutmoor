import { ok, page } from "../page-kit";
import type { PageGroupText } from "../tool-pages";

const PICTURES = ok("JPG", "PNG", "WebP");
const SAVE = ok("JPG", "PNG", "WebP");
const CANVAS = "Drawn on the browser's canvas. Saving again as JPG or WebP loses a little detail.";
const LARGE = "Very large results are scaled down to 16 megapixels, the most every browser can draw.";
const BASE = { inputs: PICTURES, outputs: SAVE, codecs: CANVAS, resolutions: LARGE, metadata: "Camera and location details are not copied into the new picture." };

export const pages: PageGroupText = {
  "photo-signature-resizer": page({
    title: "Photo and signature resizer: exact pixels and KB",
    description: "Resize a photo or signature to the exact pixels and KB your form asks for: IBPS, SSC, UPSC, JEE, NEET, CUET and PAN. Free, and nothing is uploaded.",
    intro: "Online forms turn away a photo or signature that is a few pixels or a few KB off. Choose your form, add a picture from your phone, and get a JPG with the right shape and a file size between the two limits. It is made on your own device, so your face and your signature are not sent anywhere.",
    steps: [
      ["Pick your form", "Choose IBPS, SSC, UPSC, JEE Main, NEET, CUET, or PAN, or type the numbers from any other form. Then say what the picture shows: you, your signature, your thumb print, or a written declaration."],
      ["Add the picture", "A photo from your phone is fine. Move the box until it holds only the part you need, and turn the picture if it lies on its side."],
      ["Save the JPG", "Press the button, look at the result, and download it. Grey paper behind a signature is made white for you."],
    ],
    faqs: [
      ["How do I make a photo between 20 and 50 KB?", "Choose IBPS and bank jobs, or choose Another form and type 20 and 50 as the smallest and largest KB. The quality is lowered only as far as needed to get under 50 KB, and a file that is too small is filled up to 20 KB without changing the picture."],
      ["What is the SSC signature size in pixels?", "The notices give it in centimetres: about 6.0 × 2.0 cm, as a JPG of 10 to 20 KB. At 300 DPI that is 709 × 236 pixels, which is what this tool makes."],
      ["How do I put three signatures in one picture for UPSC?", "Sign three times on one plain white sheet, one below the other with a gap between them, and photograph them together. UPSC wants all three in a single file."],
      ["My form is not in the list. Can I still use this?", "Yes. Choose Another form and type the width and height in pixels or centimetres, the DPI, and the smallest and largest KB. The numbers from the last form stay filled in, so you only change what is different."],
      ["Are my photo and signature uploaded?", "No. Your own browser opens, cuts, and saves the picture. The code of this tool has no way to send a file out."],
    ],
    compat: {
      inputs: ok("JPG", "PNG", "WebP", "HEIC", "AVIF"),
      outputs: ok("JPG"),
      codecs: "Saved by the browser as a standard JPG with the DPI written inside.",
      resolutions: "Any size from 16 to 4000 pixels on each side. The result always has the exact size of your form.",
      metadata: "Location, date, and camera details are not copied into the new picture.",
      limitations: ["This tool sets the size, the shape, and the paper colour. It does not remove the background behind a person or judge if a photo will be accepted."],
    },
  }),
  "image-to-pdf": page({
    title: "Image to PDF converter: JPG and PNG, no upload",
    description: "Turn JPG, PNG or HEIC pictures into one PDF. Set the order, page size and margin. Made in your browser, so your photos are never uploaded.",
    intro: "Put photos, scans, or screenshots into a single PDF that is easy to send or print. Arrange the order, choose A4, US Letter, or a page that matches each picture, and set a margin. Everything is assembled on your own device.",
    steps: [["Add your pictures", "Choose one or many, and move them into order."], ["Set the page", "Pick the page size, margin, and picture quality."], ["Make and download", "Press Make PDF and save the file."]],
    faqs: [
      ["Can I search or select the text in the PDF?", "No. Each page is a picture. This tool does not read the words in a photo or scan."],
      ["Will the page turn for wide pictures?", "Yes. With A4 or Letter, a wide picture gets a wide page."],
      ["How do I make a smaller PDF?", "Choose Smaller file for picture quality, or compress the pictures before adding them."],
    ],
    compat: { ...BASE, outputs: ok("PDF"), codecs: "Each picture is stored as a JPG inside the PDF. See-through areas become white.", resolutions: "Pictures wider or taller than 4000 pixels are scaled down." },
  }),
  "collage-maker": page({
    title: "Collage maker: free photo grid, no upload",
    description: "Make a photo collage from two to nine pictures. Choose columns, cell shape, spacing and border colour. Built in your browser, no watermark.",
    intro: "Gather up to nine photos into one tidy grid for a card, a post, or a print. Pick how many columns, the shape of each cell, and the space and colour between them, and watch the preview change. No watermark, all on your device.",
    steps: [["Add pictures", "Choose two to nine and set their order."], ["Arrange", "Set columns, cell shape, space, and border colour."], ["Save", "Press Make collage and download the picture."]],
    faqs: [
      ["Why are the edges of my photos cut off?", "Each photo fills its cell, so the parts that do not fit the shape are trimmed evenly from the middle outwards."],
      ["How big is the collage?", "It is 2000 pixels wide. The height follows the number of rows and the cell shape."],
      ["Can I drag photos inside a cell?", "No. Crop a photo first with Crop image if you need to choose which part shows."],
    ],
    compat: BASE,
  }),
  "combine-images": page({
    title: "Combine images side by side or vertically",
    description: "Join two or more pictures into one, left to right or top to bottom, with optional spacing. Done in your browser without uploading.",
    intro: "Stick screenshots into one long image or place two photos next to each other for a before and after. Pictures are scaled to share one height or width, nothing is cropped, and the joining happens on your own device.",
    steps: [["Add pictures", "Choose two or more in the order you want."], ["Pick direction", "Side by side or top to bottom, with or without space."], ["Combine", "Press Combine pictures and save."]],
    faqs: [
      ["What if the pictures are different sizes?", "They are scaled down to match the smallest height or width, so none of them is stretched."],
      ["Is anything cut off?", "No. Every picture is shown whole. Use the collage maker if you want an even grid instead."],
      ["Can I join long chat screenshots?", "Yes. Add them in order and choose Top to bottom. Crop repeated parts first."],
    ],
    compat: BASE,
  }),
  "meme-maker": page({
    title: "Meme maker with top and bottom text, free",
    description: "Make a meme from your own picture with bold top and bottom lines. Live preview, no watermark, no sign-up. Your picture is never uploaded.",
    intro: "Add the classic bold white lines with a black edge to your own picture. Type the top and bottom text, choose the letter size, and watch the meme appear as you type. No watermark is added and the picture stays on your device.",
    steps: [["Choose a picture", "Use your own photo or an image you may use."], ["Type the lines", "Fill in the top, the bottom, or both, and set the size."], ["Save", "Press Make meme and download it."]],
    faqs: [
      ["Which font is used?", "Impact where your device has it. Phones without Impact use another heavy font, so the look can differ a little."],
      ["Are there ready-made meme templates?", "No. Bring your own picture. Check that you have the right to share it."],
      ["Can long lines wrap?", "Yes. Lines that are too wide are broken between words."],
    ],
    compat: BASE,
  }),
  "add-text-to-photo": page({
    title: "Add text to a photo online, no watermark",
    description: "Write on a picture: choose the words, position, size and colour, with outline or shaded box. Works with many languages, in your browser.",
    intro: "Label a photo, add a date or a greeting, or write a price on a product shot. Move the words across and down with two sliders, set size and colour, and add an outline or shaded box so they stay readable. All on your device.",
    steps: [["Choose a picture", "Drop a photo."], ["Write and place", "Type, then move, size, and colour the words."], ["Save", "Press Add text and download."]],
    faqs: [
      ["Can I use Hindi, Arabic, or emoji?", "Yes. The browser draws the text with the fonts on your device, so scripts your device can show will work."],
      ["Can I add several separate texts?", "One block at a time. Save, then add the saved picture again for the next one."],
      ["Can I pick another font?", "Not in this tool. It uses one clear font so the result stays predictable."],
    ],
    compat: BASE,
  }),
  "round-corners": page({
    title: "Round the corners of an image, or make a circle",
    description: "Give a picture soft rounded corners or cut it into a circle, saved as PNG or WebP with see-through edges. Runs in your browser.",
    intro: "Soften the corners of a screenshot or turn a portrait into a round profile picture. Slide to choose how round, cut to a square first for a perfect circle, and save with see-through corners. The picture stays on your device.",
    steps: [["Choose a picture", "Drop a photo or screenshot."], ["Set roundness", "Move the slider. Tick square and use 50% for a circle."], ["Save", "Press Round corners and download."]],
    faqs: [
      ["Why not JPG?", "JPG cannot be see-through, so the corners would be filled with a colour."],
      ["How do I make a circle?", "Tick Cut to a square first and set roundness to 50%."],
      ["Can I move the circle over a face?", "The square is taken from the middle. Use Crop image first to centre the part you want."],
    ],
    compat: { ...BASE, outputs: ok("PNG", "WebP") },
  }),
  "image-filters": page({
    title: "Brighten a photo and add filters online",
    description: "Change brightness, contrast and colour strength, or make a photo black and white or sepia, with a live preview. No upload.",
    intro: "Lift a dull or dark photo in a few seconds. Move the brightness, contrast, and colour sliders or switch to black and white or sepia, with a live preview. The picture is changed on your own device and saved as a new file.",
    steps: [["Choose a picture", "Drop a photo."], ["Adjust", "Move the sliders or pick a look."], ["Save", "Press Save picture and download."]],
    faqs: [
      ["Is my original changed?", "No. A new file is saved and your original stays as it was."],
      ["Can it fix a blurry photo?", "No. These controls change light and colour only, not sharpness."],
      ["Does it keep see-through areas?", "Yes, when you save the result as PNG or WebP rather than JPG."],
    ],
    compat: BASE,
  }),
  "favicon-generator": page({
    title: "Favicon generator: ICO and PNG icons from a logo",
    description: "Make favicon.ico, Apple touch icon, Android icons, a manifest and the HTML to paste, all from one logo. Done in your browser.",
    intro: "Get the set of icons a website needs from a single logo: favicon.ico, small PNG sizes, the Apple touch icon, two large app icons, a web manifest, and the lines of HTML to add. They arrive in one ZIP, built on your device.",
    steps: [["Choose a logo", "A square image works best."], ["Set shape and background", "Show the whole logo or fill the square."], ["Download", "Press Make icons, unzip, and copy the files to your site's root folder."]],
    faqs: [
      ["Where do the files go?", "In the top folder of your website. Then paste the lines from head-snippet.html inside the page head."],
      ["Why does my icon look unclear when small?", "Fine detail and thin letters disappear at 16 pixels. A simple mark reads better."],
      ["Can I upload an SVG logo?", "Yes if your browser can draw it. It is turned into pixel images at each size."],
    ],
    compat: { ...BASE, outputs: ok("ICO and PNG icons in a ZIP"), resolutions: "16, 32, 48, 180, 192, and 512 pixels." },
  }),
  "split-image-for-instagram": page({
    title: "Instagram grid maker: split one image into posts",
    description: "Cut one picture into 3, 6, 9 or 12 posts that join up on a profile grid. Files are numbered in posting order. No upload to us.",
    intro: "Turn one wide or tall picture into a mosaic across your profile. Choose how many rows of three, frame the area, and download numbered tiles. Post them in order and they join up. The cutting is done on your own device.",
    steps: [["Choose a picture", "A large, sharp one works best."], ["Frame it", "Pick rows and post shape, then move the box."], ["Download and post", "Unzip and post post-01 first, then the rest in order."]],
    faqs: [
      ["Why is post-01 the bottom right piece?", "The newest post appears first, at the top left. Starting from the last piece makes the picture come out in order."],
      ["Will the pieces line up exactly?", "Profile layouts change and may trim thumbnails. Check how your own profile shows a post before posting a large set."],
      ["What size are the tiles?", "1080 pixels wide: 1350 tall for 4:5, or 1080 for square."],
    ],
    compat: { ...BASE, outputs: ok("JPG tiles in a ZIP"), resolutions: "Each tile is 1080 pixels wide." },
  }),
  "passport-photo": page({
    title: "Passport photo maker: crop to print size, free",
    description: "Crop a photo to passport or ID size at 300 dpi, or lay several on a 4 x 6 inch print sheet. Runs in your browser, photo never uploaded.",
    intro: "Size a photo you already have for a passport, visa, or ID print. Choose 35 × 45 mm, 2 × 2 inches, or another common size, frame your face, and save one photo or a 4 × 6 inch sheet to print. Your face stays on your device.",
    steps: [["Choose a photo", "Face the camera, in even light, against a plain background."], ["Frame it", "Pick the size and move the box around the head and shoulders."], ["Save and print", "Download, then print at 100% size."]],
    faqs: [
      ["Will this photo be accepted?", "Not guaranteed. Rules about head size, expression, glasses, and background differ by country. Check the official rules for your application."],
      ["Does it remove the background?", "No. Take the photo in front of a plain wall of the colour your rules ask for."],
      ["How do I print at the right size?", "Print the 4 × 6 sheet at a photo shop or at home with scaling set to 100% or actual size."],
    ],
    compat: { ...BASE, outputs: ok("JPG at 300 dpi"), resolutions: "The chosen photo size at 300 dots per inch, or a 1800 × 1200 sheet." },
  }),
  "color-picker": page({
    title: "Colour picker from image: HEX, RGB and HSL",
    description: "Click any point of a picture to get its HEX, RGB and HSL codes, and see the main colours. Works in your browser with no upload.",
    intro: "Match a brand colour from a logo or borrow a palette from a photo. Open the picture, click any point, and copy its HEX, RGB, or HSL code. The six most common colours are listed too. The picture is only read on your device.",
    steps: [["Choose a picture", "Drop an image."], ["Click a point", "Or click one of the main colours."], ["Copy", "Press the copy button beside the code you need."]],
    faqs: [
      ["Why is the code slightly different from the brand colour?", "Compression and shading change pixels. Click a flat area, or use the original logo file."],
      ["Can I pick colours from my screen?", "Not directly. Take a screenshot, then open that picture here."],
      ["How are the main colours chosen?", "Similar shades are grouped, and the largest groups are shown with their average colour."],
    ],
    compat: { ...BASE, outputs: ok("HEX, RGB, and HSL codes"), codecs: "Colours are read from the browser's decoded pixels.", resolutions: "Pictures over 1600 pixels are scaled down for display and reading." },
  }),
  "image-to-base64": page({
    title: "Image to Base64 converter and data URL maker",
    description: "Turn an image into a Base64 data URL, an HTML img tag or CSS, ready to copy. Done in your browser, so the picture is never uploaded.",
    intro: "Embed a small icon or logo straight into HTML, CSS, or JSON without a separate file. Drop the image and copy its data URL, an image tag, or a CSS line, or download the text. The conversion happens on your own device.",
    steps: [["Choose an image", "Up to 5 MB."], ["Copy the form you need", "Data URL, HTML, or CSS."], ["Or download", "Save the data URL as a text file."]],
    faqs: [
      ["Does Base64 make the image smaller?", "No. The text is about a third bigger than the file. Use it for small images only."],
      ["Is Base64 a form of encryption?", "No. Anyone can turn the text back into the picture."],
      ["Is hidden camera information removed?", "No. The text holds the whole file, including any location details. Remove them first if that matters."],
    ],
    compat: { ...BASE, inputs: ok("PNG", "JPG", "GIF", "WebP", "SVG"), outputs: ok("Base64 text"), codecs: "The file is encoded exactly as it is.", resolutions: "Not changed.", metadata: "Everything in the file, including camera details, is kept in the text." },
  }),
};
