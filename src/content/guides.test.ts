import { describe, expect, it } from "vitest";
import { parseTimecode } from "../lib/format";
import { TOOLS } from "../lib/tools";
import { buildTrimArgs } from "../lib/tool-args";
import { guidesForTool, relatedGuides, toolsForGuide } from "./guide-helpers";
import { GUIDES } from "./guides";
import { GUIDES_FULL, GUIDE_BODIES } from "./guides.server";

describe("guide data", () => {
  it("has the consolidated guide count and no retired duplicate", () => {
    expect(GUIDES).toHaveLength(26);
    expect(GUIDES.map((guide) => guide.slug)).not.toContain("webp-to-jpg-or-png");
    expect(GUIDE_BODIES).not.toHaveProperty("webp-to-jpg-or-png");
    expect(GUIDES.map((guide) => guide.slug)).toContain("png-vs-jpg-vs-webp");
  });

  it("has unique slugs", () => {
    const slugs = GUIDES.map((guide) => guide.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("links every guide to at least one real tool", () => {
    const toolSlugs = new Set(TOOLS.map((tool) => tool.slug));
    for (const guide of GUIDES) {
      expect(guide.tools.length, guide.slug).toBeGreaterThan(0);
      for (const slug of guide.tools) {
        expect(toolSlugs.has(slug), `${guide.slug} -> ${slug}`).toBe(true);
      }
    }
  });

  it("resolves every declared tool without dropping any", () => {
    for (const guide of GUIDES) {
      expect(toolsForGuide(guide, TOOLS).length, guide.slug).toBe(guide.tools.length);
    }
  });

  it("keeps every image guide on image tools and every video guide on video tools", () => {
    const imageGuides = [
      "social-media-image-sizes",
      "png-vs-jpg-vs-webp",
      "compress-image-without-visible-quality-loss",
      "heic-to-jpg-guide",
      "resize-image-without-losing-quality",
      "remove-location-data-from-photos",
    ];
    const videoGuides = [
      "compress-video-for-whatsapp",
      "trim-video-online",
      "edit-webm-video",
      "extract-audio-from-video",
      "convert-srt-to-vtt",
      "convert-video-to-gif",
      "extract-frame-from-video",
      "convert-mov-to-mp4",
      "compress-video-for-discord",
      "compress-video-for-instagram-reels",
      "crop-video-to-9-16",
      "reduce-video-file-size-without-losing-quality",
      "gif-to-mp4-smaller-files",
      "how-to-merge-videos-without-uploading",
      "how-to-add-captions-to-a-video-without-uploading",
      "best-video-size-for-reels-shorts-tiktok",
    ];
    const audioGuides = ["make-a-ringtone-from-a-song", "compress-audio-for-email", "mp3-vs-wav-vs-m4a"];
    for (const slug of audioGuides) {
      for (const tool of toolsForGuide(GUIDES.find((item) => item.slug === slug)!, TOOLS)) {
        expect(tool.kind, `${slug} -> ${tool.slug}`).toBe("audio");
      }
    }
    // About video, pictures and sound at once, so its tools must be of more than one kind.
    const mixedGuides = ["sample-files"];
    for (const slug of mixedGuides) {
      const kinds = toolsForGuide(GUIDES.find((item) => item.slug === slug)!, TOOLS).map((tool) => tool.kind);
      expect(new Set(kinds).size, slug).toBeGreaterThan(1);
    }
    expect([...imageGuides, ...videoGuides, ...audioGuides, ...mixedGuides].sort()).toEqual(GUIDES.map((guide) => guide.slug).sort());

    for (const slug of imageGuides) {
      const guide = GUIDES.find((item) => item.slug === slug);
      expect(guide, slug).toBeDefined();
      for (const tool of toolsForGuide(guide!, TOOLS)) {
        expect(tool.kind, `${slug} -> ${tool.slug}`).toBe("image");
      }
    }

    for (const slug of videoGuides) {
      const guide = GUIDES.find((item) => item.slug === slug);
      expect(guide, slug).toBeDefined();
      for (const tool of toolsForGuide(guide!, TOOLS)) {
        expect(tool.kind, `${slug} -> ${tool.slug}`).toBe("video");
      }
    }
  });
});

describe("relatedGuides", () => {
  it("never returns the current guide", () => {
    for (const guide of GUIDES) {
      const related = relatedGuides(guide, GUIDES, TOOLS);
      expect(related.some((item) => item.slug === guide.slug), guide.slug).toBe(false);
    }
  });

  it("prefers guides in the same medium and category", () => {
    const guide = GUIDES.find((item) => item.slug === "heic-to-jpg-guide")!;
    const related = relatedGuides(guide, GUIDES, TOOLS, 3);
    const relatedImage = related.filter((item) =>
      toolsForGuide(item, TOOLS).every((tool) => tool.kind === "image"),
    );
    expect(relatedImage.length).toBeGreaterThan(0);
  });

  it("keeps an image guide among image guides", () => {
    const guide = GUIDES.find((item) => item.slug === "social-media-image-sizes")!;
    const related = relatedGuides(guide, GUIDES, TOOLS, 3);
    expect(
      toolsForGuide(related[0], TOOLS).every((tool) => tool.kind === "image"),
      related[0].slug,
    ).toBe(true);
  });

  it("respects the requested limit", () => {
    const guide = GUIDES[0];
    expect(relatedGuides(guide, GUIDES, TOOLS, 2).length).toBe(2);
  });
});

describe("internal links", () => {
  it("resolves every tool path written into guide articles", () => {
    const toolSlugs = new Set(TOOLS.map((tool) => tool.slug));
    for (const guide of GUIDES_FULL) {
      const text = JSON.stringify(guide);
      for (const match of text.matchAll(/\/tools\/([a-z0-9-]+)/g)) {
        expect(toolSlugs.has(match[1]), `${guide.slug} -> /tools/${match[1]}`).toBe(true);
      }
    }
  });

  it("shows a tool the guides mainly about it first", () => {
    const shown = guidesForTool("resize", GUIDES);
    expect(shown.length).toBeLessThanOrEqual(4);
    expect(shown.map((guide) => guide.slug)).toContain("best-video-size-for-reels-shorts-tiktok");
    const ranks = shown.map((guide) => guide.tools.indexOf("resize"));
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it("links every guide from a tool page or another guide, not only from the lists", () => {
    const linked = new Set([
      ...TOOLS.flatMap((tool) => guidesForTool(tool.slug, GUIDES)),
      ...GUIDES.flatMap((guide) => relatedGuides(guide, GUIDES, TOOLS, 3)),
    ].map((guide) => guide.slug));
    expect(GUIDES.filter((guide) => !linked.has(guide.slug)).map((guide) => guide.slug)).toEqual([]);
  });

  it("links every tool from another tool's page", () => {
    const linked = new Set(TOOLS.flatMap((tool) => tool.related));
    expect(TOOLS.filter((tool) => !linked.has(tool.slug)).map((tool) => tool.slug)).toEqual([]);
  });
});

describe("guide files", () => {
  it("gives every guide in the index an article, and every article a place in the index", () => {
    const indexed = GUIDES.map((guide) => guide.slug).sort();
    expect(Object.keys(GUIDE_BODIES).sort()).toEqual(indexed);
  });

  it("orders guides with unique, positive numbers", () => {
    const orders = GUIDES.map((guide) => guide.order);
    expect(new Set(orders).size).toBe(orders.length);
    for (const order of orders) expect(order).toBeGreaterThan(0);
    expect(GUIDES.map((guide) => guide.order)).toEqual([...orders].sort((a, b) => a - b));
  });

  it("keeps the index free of article text", () => {
    for (const guide of GUIDES) {
      expect(guide, guide.slug).not.toHaveProperty("sections");
      expect(guide, guide.slug).not.toHaveProperty("faqs");
    }
  });

  it("has a real article for every guide", () => {
    for (const guide of GUIDES_FULL) {
      expect(guide.sections.length, guide.slug).toBeGreaterThanOrEqual(3);
      for (const section of guide.sections) {
        expect(section.heading, guide.slug).toBeTruthy();
        expect(section.paragraphs.length, `${guide.slug}: ${section.heading}`).toBeGreaterThan(0);
      }
    }
  });

  it("never repeats a section heading inside one guide (headings become anchor links)", () => {
    for (const guide of GUIDES_FULL) {
      const headings = guide.sections.map((section) => section.heading);
      expect(new Set(headings).size, guide.slug).toBe(headings.length);
    }
  });

  it("answers every question it asks", () => {
    for (const guide of GUIDES_FULL) {
      for (const faq of guide.faqs) {
        expect(faq.question.trim().endsWith("?"), `${guide.slug}: ${faq.question}`).toBe(true);
        expect(faq.answer.trim().length, `${guide.slug}: ${faq.question}`).toBeGreaterThan(40);
      }
    }
  });

  it("keeps titles and descriptions inside search-result limits", () => {
    for (const guide of GUIDES) {
      expect(guide.description.length, guide.slug).toBeLessThanOrEqual(160);
      expect(guide.excerpt.length, guide.slug).toBeLessThanOrEqual(260);
      expect(guide.published <= guide.modified, `${guide.slug}: modified before published`).toBe(true);
    }
  });

  it("documents the automatic capability boundary in each encoder guide", () => {
    const requiredTerms: Record<string, string[]> = {
      "extract-audio-from-video": ["What Cutmoor does automatically", "FLAC", "track", "sample-rate"],
      "convert-mov-to-mp4": ["What Cutmoor does automatically", "Stream copy", "CRF", "HDR"],
      "compress-video-for-discord": ["What Cutmoor does automatically", "CRF", "two-pass", "frame-rate"],
      "compress-video-for-instagram-reels": ["What Cutmoor does automatically", "keyframe", "two-pass", "HDR"],
      "crop-video-to-9-16": ["What Cutmoor does automatically", "blur padding", "keyframes", "padding colour"],
      "reduce-video-file-size-without-losing-quality": ["What Cutmoor does automatically", "CRF", "two-pass", "HEVC", "HDR"],
    };

    for (const [slug, terms] of Object.entries(requiredTerms)) {
      const guide = GUIDES_FULL.find((item) => item.slug === slug);
      expect(guide, slug).toBeDefined();
      expect(guide!.sections.some((section) => section.heading === "What Cutmoor does automatically"), slug).toBe(true);
      const text = JSON.stringify(guide).toLowerCase();
      for (const term of terms) expect(text, `${slug}: ${term}`).toContain(term.toLowerCase());
    }
  });

  it("describes trimming as a re-encode with Start and End controls", () => {
    const guide = GUIDES_FULL.find((item) => item.slug === "trim-video-online")!;
    const text = JSON.stringify(guide);
    expect(guide.title.toLowerCase()).not.toContain("without re-encoding");
    expect(text).toContain("Start");
    expect(text).toContain("End");
    expect(text.toLowerCase()).toContain("re-encodes");
    expect(text.toLowerCase()).toContain("stream copy is not offered");
  });

  it("matches introduction-removal copy to the trimmer's real range behavior", () => {
    const guide = GUIDES_FULL.find((item) => item.slug === "trim-video-online")!;
    const text = JSON.stringify(guide);
    const sourceDuration = 60;
    const startSeconds = parseTimecode("0:10");
    const end = "";
    const blankEndSeconds = end.trim() ? parseTimecode(end) : sourceDuration;
    const laterEndSeconds = parseTimecode("0:20");

    expect(buildTrimArgs({ input: "in.mp4", output: "out.mp4", startSeconds, lengthSeconds: blankEndSeconds - startSeconds }))
      .toEqual(expect.arrayContaining(["-ss", "10", "-t", "50"]));
    expect(buildTrimArgs({ input: "in.mp4", output: "out.mp4", startSeconds, lengthSeconds: laterEndSeconds - startSeconds }))
      .toEqual(expect.arrayContaining(["-ss", "10", "-t", "10"]));
    expect(text).toContain("set Start to the first frame you want to keep");
    expect(text).toContain("Leave End blank to keep the rest, or enter a later End boundary");
    expect(text).not.toContain("leave Start at 0:00 and enter the first frame you want to keep in End");
  });

  it("keeps the merged WebP conversion guidance in the format comparison", () => {
    const guide = GUIDES_FULL.find((item) => item.slug === "png-vs-jpg-vs-webp")!;
    const text = JSON.stringify(guide).toLowerCase();
    for (const term of ["first frame", "second lossy generation", "background colour", "/tools/convert-image", "download"]) {
      expect(text, term).toContain(term);
    }
  });

  it("gives the GIF guide practical playback detail and a benchmarks path", () => {
    const guide = GUIDES_FULL.find((item) => item.slug === "gif-to-mp4-smaller-files")!;
    const text = JSON.stringify(guide).toLowerCase();
    for (const term of ["/benchmarks/", "transparent", "plays once", "odd width", "/tools/loop-video"]) {
      expect(text, term).toContain(term);
    }
  });

  it("dates every substantively edited guide honestly", () => {
    const edited = [
      "trim-video-online",
      "extract-audio-from-video",
      "convert-mov-to-mp4",
      "compress-video-for-discord",
      "compress-video-for-whatsapp",
      "compress-video-for-instagram-reels",
      "best-video-size-for-reels-shorts-tiktok",
      "social-media-image-sizes",
      "crop-video-to-9-16",
      "reduce-video-file-size-without-losing-quality",
      "convert-video-to-gif",
      "png-vs-jpg-vs-webp",
      "gif-to-mp4-smaller-files",
    ];
    for (const slug of edited) {
      const modified = GUIDES.find((guide) => guide.slug === slug)?.modified ?? "";
      expect(modified >= "2026-11-30", `${slug}: ${modified}`).toBe(true);
    }
  });

  it("has no unfinished TODO left over from the scaffolder", () => {
    for (const guide of GUIDES_FULL) {
      expect(JSON.stringify(guide), guide.slug).not.toContain("TODO");
    }
  });
});
