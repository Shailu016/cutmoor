export interface ChangelogLink {
  to: string;
  label: string;
}

export interface ChangelogEntry {
  date: string;
  title: string;
  summary: string;
  added: string[];
  changed: string[];
  fixed: string[];
  links: ChangelogLink[];
}

/** Selected verified milestones. Older changes may not be listed. */
export const CHANGELOG: ChangelogEntry[] = [
  {
    date: "2026-12-25",
    title: "Three new tools and 37 test files",
    summary:
      "Photos and signatures for application forms, browser recordings that have lost their length, a test of what your browser can play, and a set of awkward files to try things on.",
    added: [
      "Photo and signature resizer: exact pixels and a file size between two limits, for exam and job forms.",
      "Repair WebM: gives a browser recording its length and index back without saving the picture again.",
      "Browser codec test: what your browser can play, make, and record.",
      "37 small sample files, each with one thing that trips up uploads, players, or converters.",
      "Convert subtitles reads UTF-16 and older Western European Windows files, not only UTF-8.",
    ],
    changed: ["Tools and guides mentioned in an article are now links."],
    fixed: [
      "Recordings from the screen, webcam, and voice recorders could come out without a length, so players would not jump ahead. The length and an index are now written when you press Stop.",
      "In Firefox, a screen or camera recording without sound was never saved. It is now.",
      "In Chrome and Edge on a computer, the first video recording could stand still for up to a second near the start. It now runs smoothly from the first moment.",
    ],
    links: [
      { to: "/tools/photo-signature-resizer", label: "Photo and signature resizer" },
      { to: "/tools/fix-webm", label: "Repair WebM" },
      { to: "/tools/codec-test", label: "Browser codec test" },
      { to: "/guides/sample-files", label: "Sample files" },
    ],
  },
  {
    date: "2026-12-17",
    title: "AVIF to JPG has its own page again",
    summary:
      "AVIF to JPG was folded into Convert image on 30 November. It is back as a page of its own, with sizes measured in Chrome and Firefox.",
    added: ["An AVIF to JPG page that starts on JPG and offers PNG for transparent pictures."],
    changed: ["The AVIF to JPG link and search result on Convert image now open the new page."],
    fixed: [],
    links: [{ to: "/tools/avif-to-jpg", label: "AVIF to JPG" }],
  },
  {
    date: "2026-12-14",
    title: "Three browsers, six fixes, and a measured result for every main tool",
    summary:
      "Ran 69 tools in Chrome, Firefox and WebKit, fixed the faults that turned up, and rewrote the main tool pages around the results.",
    added: [
      "A guide with measured sizes and times on 27 more tool pages.",
      "A guide to cutting, cropping, resizing and reversing WebM files.",
      "A browser test table, and one list of the limits every tool shares, on the Benchmarks page.",
    ],
    changed: [
      "The new look: a calmer header, larger tool panels, and a home page that starts with the job you came for.",
      "Tool pages no longer repeat the same paragraphs about privacy, memory and encoding.",
      "AV1 is now listed as readable only by Compress video and Reverse video, with the way around it for the other tools.",
    ],
    fixed: [
      "Screen and camera recordings saved as WebM by a browser could leave the video tools nearly frozen. They now finish normally.",
      "Trim video refused a file whose length the browser could not read. Leave the end empty and it keeps the rest.",
      "Video to image could not save a JPG from a 1080p video. It can now.",
      "Video to image failed when the time was at the very end of a clip. It now saves the last picture.",
      "Remove silence could drop short pauses and quiet bits of speech when part of each pause was kept. It now cuts only inside the pauses.",
      "Remove photo metadata refused HEIC, AVIF, GIF, BMP and SVG pictures in Chrome. They are now redrawn and cleaned.",
    ],
    links: [
      { to: "/benchmarks", label: "Browser tests and shared limits" },
      { to: "/guides/edit-webm-video", label: "Edit a WebM video" },
      { to: "/tools/remove-silence", label: "Remove silence" },
      { to: "/tools/remove-photo-metadata", label: "Remove photo metadata" },
    ],
  },
  {
    date: "2026-11-30",
    title: "Content, reliability, and test-quality pass",
    summary:
      "Expanded the core tool documentation, published a public methodology, reduced thin conversion pages, and fixed media/test lifecycle defects found during review.",
    added: [
      "Detailed use-case, settings, troubleshooting, and FAQ content for Compress, Resize, Trim, Convert, and Compress image.",
      "A public Benchmarks and methodology page with recorded sample outputs and explicit evidence limits.",
      "This changelog and stronger internal links to editorial, benchmark, and trust information.",
    ],
    changed: [
      "Specific image-conversion URLs now redirect to presets on the canonical Convert image tool.",
      "Ad code is omitted on security-isolated, legal, contact, editorial, benchmark, changelog, and utility pages.",
      "Guide instructions now distinguish Cutmoor's actual controls from techniques that require a desktop editor.",
      "Updated official Discord, WhatsApp, Reels, and TikTok limits, and corrected trim, frame-rate, audio, and benchmark evidence wording.",
    ],
    fixed: [
      "Subtitle conversion preserves numeric cue text, supports hourless WebVTT, and carries rounded milliseconds correctly.",
      "FFmpeg core blob URLs are released, probe listeners cannot leak, and cancelled loads cannot replace a newer encoder.",
      "Native compression no longer deletes other tabs' OPFS outputs and preserves horizontal-flip metadata.",
      "Vitest was upgraded to a patched major; the eval CLIs and storage-dependent tests now run on the supported Node versions.",
    ],
    links: [
      { to: "/benchmarks", label: "Benchmarks & methodology" },
      { to: "/tools/compress", label: "Compress video" },
      { to: "/tools/convert-image", label: "Convert image" },
      { to: "/editorial", label: "Editorial policy" },
    ],
  },
  {
    date: "2026-11-21",
    title: "All-tool privacy verification",
    summary:
      "Repeated the network check across all 34 then-current tools with a test file and recorded outbound hosts and request-body sizes.",
    added: ["A dated summary of the all-tool network check in the privacy policy and benchmark methodology."],
    changed: ["Clarified that advertising and analytics requests carry page/device information, not selected media files."],
    fixed: [],
    links: [
      { to: "/privacy", label: "Privacy policy" },
      { to: "/benchmarks#privacy-checks", label: "Privacy checks" },
    ],
  },
  {
    date: "2026-11-13",
    title: "Format and network verification baseline",
    summary:
      "Recorded the Chrome-on-Windows format matrix, WebM codec behavior, audio-extraction failure handling, and a live compression network trace.",
    added: ["Per-tool supported, limited, and unsupported format tables with known limitations."],
    changed: ["WebM conversion uses VP8 video with Vorbis audio in the tested build."],
    fixed: ["Audio extraction now reports a missing audio track clearly instead of a bare encoder error."],
    links: [
      { to: "/benchmarks#methodology", label: "How we test" },
      { to: "/tools/convert", label: "Convert video" },
      { to: "/licences", label: "Licences" },
    ],
  },
];
