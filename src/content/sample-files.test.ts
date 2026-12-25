import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { splitLinks } from "../lib/rich-text";
import { jsonLdForPath, SITE } from "../lib/seo";
import { primeGuideBodies } from "./guide-content";
import { body } from "./guides/sample-files/body";

const DIR = join(process.cwd(), "public", "samples", "test");
const SUMS = "SHA256SUMS.txt";
const files = readdirSync(DIR).filter((name) => name !== SUMS);
const rows = body.sections.flatMap((section) => section.table?.rows ?? []);

describe("the sample files page", () => {
  it("lists every file once, with its size", () => {
    const listed = rows.map(([cell]) => {
      const [link, size] = splitLinks(cell);
      if (typeof link === "string" || typeof size !== "string") throw new Error(`No link in "${cell}"`);
      expect(link.href).toBe(`/samples/test/${link.label}`);
      const bytes = readFileSync(join(DIR, link.label)).length;
      expect(size, link.label).toBe(`, ${Math.max(1, Math.round(bytes / 1024))}\u00a0KB`);
      return link.label;
    });
    expect([...listed].sort()).toEqual([...files].sort());
  });

  it("says how many there are and how much they weigh together", () => {
    const total = files.reduce((sum, name) => sum + readFileSync(join(DIR, name)).length, 0);
    expect(body.sections[0].paragraphs[1]).toContain(`There are ${files.length} files, and all of them together are ${(total / 1024 / 1024).toFixed(1)} MB.`);
  });

  it("offers the right fingerprints", () => {
    const expected = files.sort().map((name) => `${createHash("sha256").update(readFileSync(join(DIR, name))).digest("hex")}  ${name}\n`);
    // Git on Windows may give the list itself other line endings. The site is built on Linux, which keeps them.
    expect(readFileSync(join(DIR, SUMS), "utf8").replaceAll("\r\n", "\n")).toBe(expected.join(""));
  });

  it("describes every file to search engines", () => {
    primeGuideBodies({ "sample-files": body });
    const graph = jsonLdForPath("/guides/sample-files")["@graph"] as Record<string, unknown>[];
    const data = graph.find((item) => item["@type"] === "Dataset") as { license: string; distribution: { contentUrl: string; description: string }[] };
    expect(data.license).toBe(`${SITE.url}/guides/sample-files/#what-these-files-are-for`);
    expect(data.distribution.map((file) => file.contentUrl.replace(`${SITE.url}/samples/test/`, "")).sort()).toEqual([...files].sort());
    for (const file of data.distribution) expect(file.description).not.toContain("](");
    expect((jsonLdForPath("/guides/trim-video-online")["@graph"] as Record<string, unknown>[]).map((item) => item["@type"])).not.toContain("Dataset");
  });

  it("names only files that exist", () => {
    const text = JSON.stringify(body);
    for (const [name] of text.matchAll(/[a-z0-9-]+\.(?:mp4|webm|mkv|mov|avi|jpg|png|gif|webp|avif|heic|jxl|svg|mp3|m4a|flac|wav|opus|srt)\b/g)) expect(files, name).toContain(name);
  });
});
