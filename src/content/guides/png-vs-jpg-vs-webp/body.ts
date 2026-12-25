import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "The one-minute answer",
      paragraphs: [
        "Use JPG for photographs and files that must open almost anywhere. Use PNG for screenshots, diagrams, logos, and transparency. Use WebP for web delivery when you control the format and want an efficient file. None of the three is universally best.",
      ],
      table: {
        headers: ["Format", "Compression", "Transparency", "Best for", "Watch out for"],
        rows: [
          ["JPG", "Lossy", "No", "Photos, email, print, universal uploads", "Artifacts around text and sharp edges"],
          ["PNG", "Lossless", "Yes", "Screenshots, logos, diagrams", "Large photo files"],
          ["WebP", "Lossy or lossless", "Yes", "Efficient web images", "Rejected by some older software and upload forms"],
        ],
        caption:
          "A format can be displayable in a browser without being exportable there. Cutmoor checks the actual canvas encoder before offering WebP output.",
      },
    },
    {
      heading: "How JPG and PNG compression differ",
      paragraphs: [
        "JPG discards detail to make a smaller file. It works well for photographs, but high-contrast text and sharp edges can develop halos or blocks. Higher quality keeps more detail; repeated saves add another generation of loss.",
        "PNG is lossless: the decoded pixels match the encoded pixels. Its compression works especially well on flat colours, repeated patterns, and text. That makes PNG useful for interface graphics, but a photograph saved as PNG can be much larger than a high-quality JPG with little visible benefit.",
      ],
      bullets: [
        "For photos, a JPG quality around 85–92 is a reasonable starting range; inspect the actual result.",
        "For screenshots and logos, PNG avoids JPG ringing around edges.",
        "PNG is not a quality upgrade for an existing JPG. It preserves the current pixels and artifacts rather than recovering discarded detail.",
        "JPG cannot store transparency. Transparent pixels must be filled with a colour before export.",
      ],
    },
    {
      heading: "Where WebP fits—and why you may have received one",
      paragraphs: [
        "WebP was designed for efficient web delivery. It supports lossy and lossless compression, transparency, and animation, and modern browsers can display it. At comparable visual quality, lossy WebP is often smaller than JPG, while lossless WebP can be smaller than PNG on suitable graphics.",
        "Websites may serve or save WebP automatically, so the format can appear even when you expected JPG or PNG. Browsers usually open it without trouble. Older editing programs, printing workflows, some phones, and many upload forms may reject it, which is a compatibility problem rather than a sign that the file is damaged.",
      ],
      bullets: [
        "Renaming a .webp file to .jpg does not convert it. The bytes remain WebP and may still be rejected.",
        "Some browsers can display WebP but cannot encode it from a canvas. Cutmoor disables WebP export when its runtime check fails, leaving JPG and PNG available.",
        "Converting WebP to JPG or PNG improves compatibility but cannot recover quality the original WebP encoding discarded.",
      ],
    },
    {
      heading: "Converting WebP: JPG or PNG?",
      paragraphs: [
        "Choose the target from the image content and the destination, not from a blanket rule about file size.",
      ],
      table: {
        headers: ["The image is", "Convert to", "Why"],
        rows: [
          ["A photograph", "JPG", "Small, familiar, and accepted widely"],
          ["A logo or icon with transparency", "PNG", "Keeps the alpha channel"],
          ["A screenshot with text", "PNG", "Keeps text and line edges crisp"],
          ["A drawing with flat colours", "PNG", "Avoids new lossy artifacts"],
          ["An image for a strict legacy upload form", "JPG", "Most likely to be accepted; choose a deliberate background"],
        ],
      },
      callout:
        "If transparency matters, choose PNG. JPG has no alpha channel, so Cutmoor fills transparent areas with the colour you select; white is the default.",
    },
    {
      heading: "Quality, file size, and animation limits",
      paragraphs: [
        "Most WebP photos use lossy compression. Converting one to JPG compresses the picture again, creating a second lossy generation. Start with a high JPG quality—Cutmoor defaults to 90—and compare fine textures, gradients, and text. Converting to PNG adds no further lossy compression, but it cannot undo damage already present in the WebP.",
        "The converted JPG or PNG may be larger than the WebP. That is expected when trading WebP's efficiency for compatibility or lossless PNG output, and it does not mean the conversion failed.",
        "JPG and PNG are still-image formats. An animated WebP is converted as a still: only the first frame is kept, and the animation is not preserved. Use GIF to MP4 at /tools/gif-to-mp4 when you need the motion in a video file.",
      ],
    },
    {
      heading: "Convert a WebP step by step",
      paragraphs: [
        "Use Convert image for a direct WebP-to-JPG or WebP-to-PNG conversion. Choose your WebP file, then select the output you need. The image is decoded and re-encoded in your browser, not uploaded.",
      ],
      bullets: [
        "1. Open Convert image at /tools/convert-image and choose the .webp file.",
        "2. Leave the output as JPG for a photo, or switch to PNG to preserve transparency and avoid another lossy encode.",
        "3. For JPG, use the quality slider. Quality 90 is the default for photos; lower values make smaller files with more visible loss.",
        "4. If the WebP has transparency and you chose JPG, select the background colour that should replace the see-through area.",
        "5. Press Convert, then download and open the result in the older app or upload form that rejected WebP.",
        "6. For other source formats or WebP output, use Convert image at /tools/convert-image. WebP output appears only when the browser can encode it correctly.",
      ],
    },
    {
      heading: "Transparency, metadata, and colour",
      paragraphs: [
        "PNG and WebP can carry an alpha channel; JPG cannot. A transparent logo exported to JPG gets a solid background and cannot blend cleanly onto a dark page unless you chose that background deliberately.",
        "A canvas-based conversion such as Cutmoor's redraws the image and strips EXIF, GPS, camera, and most other metadata. Orientation is applied to the pixels, so the image stays upright, but copyright and colour-profile fields are not carried over. Keep the original if those fields matter. To take out only the place and the camera details, and leave the pixels alone, see [how to remove location data](/guides/remove-location-data-from-photos).",
        "Browser conversion generally works in sRGB. For print or wide-gamut work where exact colour matters, keep the original and use a colour-managed editor rather than treating a quick format conversion as colour management.",
      ],
    },
    {
      heading: "A practical decision tree",
      paragraphs: [
        "Start with the destination and the content, then choose the format.",
      ],
      bullets: [
        "Photograph for a person, app, or print workflow? Choose JPG.",
        "Screenshot, diagram, logo, or transparent graphic? Choose PNG.",
        "Image for a website you control? Choose WebP when the browser can encode it, with a JPG or PNG fallback where needed.",
        "Older app refuses WebP? Convert a copy to JPG or PNG; do not overwrite the only original.",
        "File still too large? Resize first, then compare formats. A smaller canvas usually matters more than changing the extension.",
      ],
    },
  ],
  faqs: [
    {
      question: "Is PNG better quality than JPG?",
      answer:
        "PNG is lossless, while JPG is lossy. But converting an existing JPG to PNG keeps its current artifacts and usually makes the file larger. For photographs, a high-quality JPG is often the better delivery format.",
    },
    {
      question: "Is WebP smaller than JPG?",
      answer:
        "Often, especially for lossy web photos, but the difference depends on content, quality, and encoder. Conversion is worth it when WebP is rejected by the destination, even if the new file is larger.",
    },
    {
      question: "Does converting WebP to JPG lose quality?",
      answer:
        "It adds another lossy encode because most WebP photos are already compressed. Use a high JPG quality and keep the WebP original. PNG avoids further lossy compression but cannot restore discarded detail.",
    },
    {
      question: "Can I convert an animated WebP to JPG or PNG?",
      answer:
        "Only as a still image. Cutmoor keeps the first frame and does not preserve animation. Use GIF to MP4 if the destination accepts video and you need the motion.",
    },
    {
      question: "Why does my transparent logo turn white?",
      answer:
        "JPG cannot store transparency. Choose PNG, or deliberately select the background colour used when exporting a JPG.",
    },
    {
      question: "Why is my converted file bigger than the WebP?",
      answer:
        "WebP is often more efficient, and PNG is lossless. A larger JPG or PNG can be the expected cost of compatibility; compare the actual files rather than assuming conversion always saves space.",
    },
    {
      question: "Does converting an image remove EXIF and GPS data?",
      answer:
        "Yes. Cutmoor redraws and re-encodes the pixels, so camera, GPS, and most other metadata are not copied. Orientation is applied, but colour-profile and copyright metadata are not preserved.",
    },
    {
      question: "Why can't I choose WebP output in my browser?",
      answer:
        "A browser may display WebP without being able to encode it from a canvas. Cutmoor tests the encoder and disables that output when necessary, rather than returning a mislabeled PNG. JPG and PNG remain available.",
    },
  ],
};
