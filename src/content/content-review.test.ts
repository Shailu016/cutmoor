import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { compatForTool } from "../lib/formats";
import { TOOLS } from "../lib/tools";
import { BENCHMARK_ROWS } from "./benchmarks";
import { CHANGELOG } from "./changelog";
import { GUIDES_FULL } from "./guides.server";
import { SITE_PAGES } from "./site-pages";
import { TOOL_BODIES } from "./tool-content.server";

function guideText(slug: string): string {
  const guide = GUIDES_FULL.find((item) => item.slug === slug);
  if (!guide) throw new Error(`Missing guide: ${slug}`);
  return JSON.stringify(guide);
}

function toolText(slug: string): string {
  return JSON.stringify(TOOLS.find((tool) => tool.slug === slug));
}

describe("reviewed platform limits", () => {
  it("uses Discord's 20 MB non-Nitro baseline with experiment and plan caveats", () => {
    const text = guideText("compress-video-for-discord");
    expect(text).toContain("20 MB");
    expect(text).toContain("non-Nitro");
    expect(text).toContain("upload-limit experiments");
    expect(text).toContain("Nitro Basic");
    expect(text).not.toContain("Discord's free upload limit is commonly listed as 10 MB");
    expect(toolText("compress")).toContain("20 MB non-Nitro baseline");
    expect(toolText("compress")).not.toContain("10 MB for Discord");
    expect(guideText("convert-video-to-gif")).toContain("Discord's current non-Nitro baseline is 20 MB");
    expect(guideText("convert-video-to-gif")).not.toContain("Free Discord accounts can upload files up to 10 MB");
  });

  it("keeps WhatsApp's 64/100 MB chat baselines, 2 GB documents, and 90-second Status", () => {
    const text = guideText("compress-video-for-whatsapp");
    for (const term of ["64 MB", "100 MB", "faster connections", "2 GB", "90 seconds"]) {
      expect(text, term).toContain(term);
    }
    expect(text).not.toContain("About 16 MB");
    expect(text).not.toContain("Status is a 60-second format");
  });

  it("distinguishes Reels and TikTok creation, upload, and Studio limits", () => {
    const reels = guideText("compress-video-for-instagram-reels");
    const sizes = guideText("best-video-size-for-reels-shorts-tiktok");
    expect(reels).toContain("record and edit Reels up to 20 minutes");
    expect(reels).toContain("feature ceiling, not a recommended length");
    expect(sizes).toContain("Up to 20 minutes to record/edit");
    expect(sizes).toContain("In-app recording up to 10 minutes");
    expect(sizes).toContain("in-app upload up to 60 minutes");
    expect(sizes).toContain("Studio up to 30 minutes");
    expect(sizes).toContain("under 10 GB");
    expect(sizes).toContain("official sources conflict");
    expect(sizes).not.toContain("A three-minute Reel");
  });
});

describe("reviewed compression behavior", () => {
  it("documents the native 30 fps cap instead of promising to preserve 60 fps", () => {
    const sources = [
      guideText("compress-video-for-discord"),
      guideText("compress-video-for-instagram-reels"),
      guideText("reduce-video-file-size-without-losing-quality"),
      JSON.stringify(TOOL_BODIES.compress),
      toolText("compress"),
      JSON.stringify(compatForTool("compress")),
    ];
    for (const text of sources) {
      expect(text).toContain("20 minutes");
      expect(text).toContain("1,500 kbps");
      expect(text).toContain("30 fps");
      expect(text).toContain("60 fps");
      expect(text).toContain("FFmpeg");
    }
    expect(guideText("compress-video-for-discord")).not.toContain("A 60 fps source is not converted to 30 fps");
  });

  it("keeps the 96 kbps rule native-only and qualifies silent continuation", () => {
    const text = JSON.stringify(TOOL_BODIES.compress);
    const compat = JSON.stringify(compatForTool("compress"));
    for (const source of [text, compat, toolText("compress")]) {
      expect(source).toContain("96 kbps");
      expect(source).toContain("128 kbps");
      expect(source).toContain("native");
      expect(source).toContain("FFmpeg");
    }
    expect(text).toContain("full FFmpeg video fallback uses 128 kbps");
    expect(text).toContain("explicitly drops the audio");
    expect(text).toContain("not offered for unrelated failures");
    expect(text).toContain("retry can still fail");
  });
});

describe("reviewed evidence and storage claims", () => {
  it("does not turn the sparse fixture or AV1 planner case into completed benchmarks", () => {
    const compat = compatForTool("compress")!;
    const tool = TOOLS.find((item) => item.slug === "compress")!;
    const largeFileFaq = tool.faqs.find((faq) => faq.question === "How large a file can it handle?")!;
    for (const text of [compat.maxTested, largeFileFaq.answer]) {
      expect(text).toContain("sparse 2.9 GiB MP4");
      expect(text).toContain("large-offset");
      expect(text).toContain("storage");
      expect(text).toContain("unverified");
      expect(text).not.toContain("The largest we have tested is a 2.9 GB MKV");
    }

    const page = readFileSync(resolve(process.cwd(), "src/pages/BenchmarksPage.tsx"), "utf8");
    expect(page).toContain("sparse 2.9 GiB MP4");
    expect(page).toContain("unverified planning case");
    expect(page).not.toContain("completed <strong>2.9 GB MKV</strong>");
  });

  it("publishes no GIF comparison without CARD_ART evidence", () => {
    expect(BENCHMARK_ROWS.map((row) => row.slug)).not.toContain("gif-to-mp4");
    expect(BENCHMARK_ROWS.map((row) => row.slug)).not.toContain("convert");
    const text = guideText("gif-to-mp4-smaller-files");
    expect(text).toContain("No measured GIF-to-MP4 comparison is published");
    expect(text).toContain("/benchmarks/");
  });

  it("describes native video processing and temporary OPFS cleanup honestly", () => {
    const about = SITE_PAGES.find((page) => page.slug === "about")!;
    const privacy = SITE_PAGES.find((page) => page.slug === "privacy")!;
    const cookies = SITE_PAGES.find((page) => page.slug === "cookies")!;
    for (const page of [about, privacy]) {
      const text = JSON.stringify(page);
      expect(text).toContain("WebCodecs");
      expect(text).toContain("FFmpeg");
      expect(text).toContain("fallback");
    }
    expect(cookies.updated).toBe("2026-11-30");
    const cookieText = JSON.stringify(cookies);
    expect(cookieText).toContain("Four kinds of browser storage");
    expect(cookieText).toContain("success, failure, or cancellation");
    expect(cookieText).toContain("killed tab or worker");
    expect(cookieText).toContain("clearing this site's data removes it");
    expect(cookieText).not.toContain("removed at your next compress job");
  });

  it("uses user-facing changelog scope wording and dates the historical tool count", () => {
    const text = JSON.stringify(CHANGELOG);
    expect(text).not.toContain("shallow repository");
    expect(text).toContain("all 34 then-current tools");
    const page = readFileSync(resolve(process.cwd(), "src/pages/ChangelogPage.tsx"), "utf8");
    expect(page).toContain("selected verified");
    expect(page).toContain("older changes may not be listed");
    expect(page).not.toContain("shallow repository");
  });

  it("keeps README branding, ad-serving, codec, and image-export notes aligned", () => {
    const text = readFileSync(resolve(process.cwd(), "README.md"), "utf8").replace(/\s+/g, " ");
    expect(text).toContain("public/og-image-2.png");
    expect(text).not.toContain("public/og-image.png");
    expect(text).toContain("ad-serving routes");
    expect(text).toContain("native WebCodecs");
    expect(text).toContain("sparse 2.9 GiB MP4");
    expect(text).not.toContain("verification notes include a completed 2.9 GB MKV");
    expect(text).toContain("without re-encoding the pixels");
  });
});
