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
