import { describe, expect, it } from "vitest";
import { canServeAds, crossesAdFreeBoundary, crossesAdServingBoundary, isAdFreePath } from "./ad-free";

describe("isAdFreePath", () => {
  it("is true for the captions page in every URL form", () => {
    for (const path of ["/tools/auto-captions", "/tools/auto-captions/", "/tools/auto-captions/?captions-test", "/tools/auto-captions#editor", "/tools/auto-captions/sub"]) {
      expect(isAdFreePath(path), path).toBe(true);
    }
  });

  it("is false for every other page, including look-alikes", () => {
    for (const path of ["/", "/tools", "/tools/", "/tools/compress/", "/tools/auto-captions-extra", "/tools/captions/", "/guides/", "/tools/auto-caption"]) {
      expect(isAdFreePath(path), path).toBe(false);
    }
  });
});

describe("canServeAds", () => {
  it("allows ads only on discovery, tool, and guide pages", () => {
    for (const path of ["/", "/tools", "/tools/compress/", "/guides", "/guides/trim-video-online/"]) {
      expect(canServeAds(path), path).toBe(true);
    }
  });

  it("suppresses ads on security, trust, contact, and utility pages", () => {
    for (const path of ["/tools/auto-captions/", "/tools/not-a-tool/", "/guides/not-a-guide/", "/tools/auto-captions-extra/", "/about/", "/contact/", "/privacy/", "/terms/", "/cookies/", "/editorial/", "/licences/", "/benchmarks/", "/changelog/", "/404.html"]) {
      expect(canServeAds(path), path).toBe(false);
    }
  });
});

describe("crossesAdServingBoundary", () => {
  it("requires a document load when moving between ad-serving and ad-suppressed pages", () => {
    expect(crossesAdServingBoundary("/tools/compress/", "/privacy/")).toBe(true);
    expect(crossesAdServingBoundary("/privacy/", "/guides/")).toBe(true);
    expect(crossesAdServingBoundary("/tools/compress/", "/guides/trim-video-online/")).toBe(false);
    expect(crossesAdServingBoundary("/tools/compress/", "/tools/not-a-tool/")).toBe(true);
  });
});

describe("crossesAdFreeBoundary", () => {
  it("is true only when one side is the captions page and the other is not", () => {
    expect(crossesAdFreeBoundary("/tools/compress/", "/tools/auto-captions/")).toBe(true);
    expect(crossesAdFreeBoundary("/tools/auto-captions/", "/guides/")).toBe(true);
    expect(crossesAdFreeBoundary("/tools/auto-captions/", "/tools/auto-captions/?captions-test")).toBe(false);
    expect(crossesAdFreeBoundary("/tools/compress/", "/guides/")).toBe(false);
  });
});
