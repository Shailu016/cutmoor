import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { changedUrls, findKey, payload, sitemapEntries } from "./indexnow.mjs";

const sitemap = (pages) =>
  `<urlset>${Object.entries(pages)
    .map(([path, date]) => `<url>\n    <loc>https://cutmoor.com${path}</loc>${date ? `\n    <lastmod>${date}</lastmod>` : ""}\n  </url>`)
    .join("\n")}</urlset>`;
const read = (pages) => sitemapEntries(sitemap(pages));

describe("IndexNow", () => {
  it("reads addresses and change dates from a sitemap", () => {
    expect([...read({ "/": "", "/tools/trim/": "2026-12-14" })]).toEqual([["https://cutmoor.com/", ""], ["https://cutmoor.com/tools/trim/", "2026-12-14"]]);
  });

  it("sends only pages that are new, changed or gone, with the list page they belong to", () => {
    const before = read({ "/": "", "/tools/": "", "/guides/": "", "/tools/trim/": "2026-12-14", "/tools/crop/": "2026-12-14", "/guides/old/": "2026-11-01" });
    const after = read({ "/": "", "/tools/": "", "/guides/": "", "/tools/trim/": "2026-12-25", "/tools/crop/": "2026-12-14", "/tools/new/": "2026-12-25" });
    expect(changedUrls(before, after).sort()).toEqual(
      ["/guides/", "/guides/old/", "/tools/", "/tools/new/", "/tools/trim/"].map((path) => `https://cutmoor.com${path}`),
    );
  });

  it("sends nothing when nothing changed", () => {
    const pages = read({ "/": "", "/tools/trim/": "2026-12-14" });
    expect(changedUrls(pages, pages)).toEqual([]);
  });

  it("uses the key file that is really on the site", async () => {
    const folder = join(process.cwd(), "public");
    const key = findKey(await readdir(folder));
    expect(key).toMatch(/^[0-9a-f]{32}$/);
    expect((await readFile(join(folder, `${key}.txt`), "utf8")).trim()).toBe(key);
    expect(payload(["https://cutmoor.com/tools/trim/"], key)).toEqual({
      host: "cutmoor.com",
      key,
      keyLocation: `https://cutmoor.com/${key}.txt`,
      urlList: ["https://cutmoor.com/tools/trim/"],
    });
  });
});
