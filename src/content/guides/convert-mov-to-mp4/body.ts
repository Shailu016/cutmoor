import type { GuideBody } from "../../types";

export const body: GuideBody = {
  sections: [
    {
      heading: "What MOV actually is",
      paragraphs: [
        "MOV is a container introduced with QuickTime. The extension describes the box, not the codec inside it. A MOV can hold H.264, HEVC, ProRes, or another supported codec, along with audio and metadata. Two files named clip.mov can therefore need very different decoding work.",
        "An iPhone recording is commonly H.264 or HEVC in MOV, while a camera master may use a much larger editing codec. Changing the extension to .mp4 does not convert either one: the streams inside remain unchanged.",
      ],
    },
    {
      heading: "When MP4 is the better choice",
      paragraphs: [
        "MP4 is also a container, but MP4 with H.264 video and AAC audio is the familiar delivery combination across phones, browsers, TVs, and social platforms. That compatibility is the main reason to convert a MOV rather than a guarantee that every MP4 will play everywhere.",
      ],
      bullets: [
        "Sharing: H.264 MP4 is less likely to need an extra codec on the recipient's device.",
        "Web delivery: Cutmoor's MP4 exports place the playback index at the front of the file.",
        "Size: converting a large editing codec to H.264 can produce a much smaller file, with some quality loss.",
        "Handoff: a standard MP4 is a safer choice when you do not know what software the other person uses.",
      ],
    },
    {
      heading: "What Cutmoor does automatically",
      paragraphs: [
        "The Convert video tool asks for an input file and an output format. Choose MOV as the input and MP4 as the output; Cutmoor handles the codec settings.",
      ],
      bullets: [
        "Video: re-encoded to H.264 with a fixed veryfast preset and CRF 23. CRF and preset are encoder defaults, not UI controls.",
        "Audio: encoded to AAC at 192 kbps. There is no audio bitrate, channel, or track selector.",
        "Container: MP4 with faststart enabled automatically; there is no faststart switch.",
        "Compatibility output: no HEVC, ProRes, AV1, alpha-channel, or lossless MP4 mode is offered.",
        "Stream copy: not offered. Even when the MOV already contains H.264 and AAC, Cutmoor decodes and re-encodes the file.",
        "Advanced video handling: no profile, level, keyframe, two-pass, frame-rate, or HDR tone-mapping controls are exposed.",
      ],
      callout:
        "If the source is already the MP4 you need, do not convert it again. Cutmoor's conversion is always a new encode, not a container-only remux.",
    },
    {
      heading: "H.264 versus HEVC, as background",
      paragraphs: [
        "H.264 trades some compression efficiency for broad playback support. HEVC can deliver similar quality with fewer bits, but older devices and editors may not decode it. That distinction explains why an HEVC MOV may be smaller than the H.264 MP4 you create for compatibility. Browser codec test shows if your own browser can play HEVC.",
        "Cutmoor's MP4 output is H.264. You cannot choose HEVC in this converter, so the comparison is context for the trade-off rather than a setting you can apply in the tool.",
      ],
    },
    {
      heading: "Convert a MOV step by step",
      paragraphs: [
        "Use the highest-quality source you have and keep it until the downloaded MP4 has been checked.",
      ],
      bullets: [
        "1. Open Convert video at /tools/convert and choose the MOV file.",
        "2. Select MP4. The format note confirms H.264 video and AAC audio.",
        "3. Press Convert to MP4 and wait for the browser encoder to finish.",
        "4. Download the result and compare its duration, dimensions, orientation, and sound with the original.",
        "5. Play it in a second player or on the device that will receive it before deleting the MOV.",
      ],
    },
    {
      heading: "Conversion pitfalls",
      paragraphs: [
        "A new container does not repair a damaged source or preserve every feature of a professional MOV.",
      ],
      bullets: [
        "Quality loss: H.264 is lossy, and a large ProRes source will not remain identical after conversion.",
        "Transparency: H.264 MP4 does not carry an alpha channel. A transparent source needs a different delivery format.",
        "HDR: Cutmoor has no tone-mapping control. HDR footage can look washed out or clipped on a standard display, so check it carefully before delivery.",
        "Multiple audio tracks: Cutmoor does not let you pick one. Prepare a file with the intended soundtrack first if the default stream is wrong.",
        "Variable frame rate and rotation: these source characteristics can expose player differences. Check motion, sync, and orientation in the exported file.",
        "Unsupported codecs: a browser-readable extension is not a guarantee that every codec inside it will decode. Start with a common H.264 or HEVC source if conversion fails.",
      ],
    },
  ],
  faqs: [
    {
      question: "Is MOV higher quality than MP4?",
      answer:
        "Not by container alone. Quality depends on the codec, bitrate, resolution, and source. A ProRes MOV is designed for editing; an H.264 MP4 is usually a smaller delivery copy.",
    },
    {
      question: "Will converting MOV to MP4 lose quality?",
      answer:
        "Yes, because Cutmoor re-encodes to H.264 and AAC. Stream copy could avoid that when the streams are compatible, but Cutmoor does not offer it.",
    },
    {
      question: "Can I choose HEVC or adjust CRF in Cutmoor?",
      answer:
        "No. The MP4 conversion uses fixed H.264 settings. CRF 23 and the veryfast preset happen inside the encoder and are not controls in the interface.",
    },
    {
      question: "Does Cutmoor tone-map HDR MOV footage?",
      answer:
        "No HDR tone-mapping option is available. Check an HDR source on a standard display and use a colour-managed editor if accurate SDR conversion is required.",
    },
    {
      question: "Why is the MP4 not smaller than the MOV?",
      answer:
        "The source may already use an efficient codec, or the new encode may use more bits for its content and settings. Compare the actual file sizes and keep the original rather than assuming every conversion saves space.",
    },
  ],
};
