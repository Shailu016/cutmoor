import { describe, expect, it } from "vitest";
import { GUIDE_SOURCES } from "../content/guide-sources";
import { INDEXABLE_PAGES, jsonLdForPath, PRERENDER_PAGES, robotsDirective } from "./seo";

describe("search snippets", () => {
  // Search results cut titles at roughly 60 characters and descriptions at roughly 160.
  for (const page of INDEXABLE_PAGES) {
    it(`${page.path} fits in a search result`, () => {
      expect(page.title.length, page.title).toBeLessThanOrEqual(60);
      expect(page.description.length, page.description).toBeLessThanOrEqual(160);
    });
  }

  it("gives every page its own title and description", () => {
    expect(new Set(INDEXABLE_PAGES.map((page) => page.title)).size).toBe(INDEXABLE_PAGES.length);
    expect(new Set(INDEXABLE_PAGES.map((page) => page.description)).size).toBe(INDEXABLE_PAGES.length);
  });
});

describe("route indexing policy", () => {
  it("includes the new evidence pages in both prerender and indexable inventories", () => {
    expect(PRERENDER_PAGES.some((page) => page.path === "/benchmarks")).toBe(true);
    expect(PRERENDER_PAGES.some((page) => page.path === "/changelog")).toBe(true);
    expect(INDEXABLE_PAGES.some((page) => page.path === "/benchmarks")).toBe(true);
    expect(INDEXABLE_PAGES.some((page) => page.path === "/changelog")).toBe(true);
    expect(INDEXABLE_PAGES.every((page) => !page.noindex)).toBe(true);
  });

  it("uses explicit index and noindex directives", () => {
    const benchmark = INDEXABLE_PAGES.find((page) => page.path === "/benchmarks")!;
    const missing = PRERENDER_PAGES.find((page) => page.path === "/missing");
    expect(robotsDirective(benchmark)).toBe("index, follow, max-image-preview:large");
    expect(robotsDirective({ ...benchmark, noindex: true })).toBe("noindex, follow");
    expect(robotsDirective({ ...benchmark, noindex: true, nofollow: true })).toBe("noindex, nofollow");
    expect(missing).toBeUndefined();
  });

  it("emits source entities instead of bare citation strings", () => {
    const graph = jsonLdForPath("/guides/compress-video-for-whatsapp")["@graph"] as Array<Record<string, unknown>>;
    const article = graph.find((item) => item["@type"] === "Article") as { citation?: Array<Record<string, unknown>> };
    expect(article.citation?.length).toBe(GUIDE_SOURCES["compress-video-for-whatsapp"].length);
    for (const source of article.citation ?? []) {
      expect(source["@type"]).toBe("CreativeWork");
      expect(typeof source.name).toBe("string");
      expect(typeof source.url).toBe("string");
    }
  });

  it("omits breadcrumbs for noindex pages and uses visible short labels", () => {
    const missing = jsonLdForPath("/tools/not-a-tool")["@graph"] as Array<Record<string, unknown>>;
    expect(missing.some((item) => item["@type"] === "BreadcrumbList")).toBe(false);
    const benchmarks = jsonLdForPath("/benchmarks")["@graph"] as Array<Record<string, unknown>>;
    const breadcrumb = benchmarks.find((item) => item["@type"] === "BreadcrumbList") as { itemListElement: Array<{ name: string }> };
    expect(breadcrumb.itemListElement.at(-1)?.name).toBe("Benchmarks");
  });
});
