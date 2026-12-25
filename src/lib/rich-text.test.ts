import { describe, expect, it } from "vitest";
import { GUIDE_BODIES } from "../content/guides.server";
import { TOOL_BODIES } from "../content/tool-content.server";
import { GUIDES } from "../content/guides";
import type { GuideSection } from "../content/types";
import { PAGE_META } from "./seo";
import { linkTools, splitLinks } from "./rich-text";
import { TOOLS } from "./tools";

const section = (...paragraphs: string[]): GuideSection => ({ heading: "Test", paragraphs });

describe("links in article text", () => {
  it("splits text into words and links", () => {
    expect(splitLinks("No links here.")).toEqual(["No links here."]);
    expect(splitLinks("Try [Trim video](/tools/trim) or [the notice](https://example.org/a?b=c%3D).")).toEqual([
      "Try ",
      { label: "Trim video", href: "/tools/trim" },
      " or ",
      { label: "the notice", href: "https://example.org/a?b=c%3D" },
      ".",
    ]);
  });

  it("leaves brackets and unsafe addresses as plain text", () => {
    for (const text of ["An array [1, 2] (of two).", "[run](javascript:alert(1))", "[old](http://example.org)"]) expect(splitLinks(text)).toEqual([text]);
  });

  it("links the first mention of each tool, never the page's own, and never twice", () => {
    const [first, second] = linkTools([section("Use Trim video, then Compress video."), section("Trim video again, and Convert video.")], "convert");
    expect(first.paragraphs).toEqual(["Use [Trim video](/tools/trim), then [Compress video](/tools/compress)."]);
    expect(second.paragraphs).toEqual(["Trim video again, and Convert video."]);
  });

  it("does not add a second link to a tool that the writer linked by hand", () => {
    const [linked] = linkTools([section("Trim video first. Or [cut it](/tools/trim) later.")]);
    expect(linked.paragraphs).toEqual(["Trim video first. Or [cut it](/tools/trim) later."]);
  });
});

describe("links in the published articles", () => {
  const paths = new Set(PAGE_META.map((page) => page.path));
  const articles = [...Object.entries(TOOL_BODIES), ...Object.entries(GUIDE_BODIES)];

  it("point to pages that exist", () => {
    for (const [slug, body] of articles)
      for (const part of body.sections.flatMap((item) => [...item.paragraphs, ...(item.bullets ?? []), item.callout ?? "", item.table?.caption ?? "", ...(item.table?.rows.flat() ?? [])]).flatMap(splitLinks))
        if (typeof part !== "string" && part.href.startsWith("/") && !part.href.startsWith("/samples/")) expect(paths.has(part.href.split(/[?#]/)[0].replace(/(.)\/$/, "$1")), `${slug}: ${part.href}`).toBe(true);
  });

  it("are not used in text that is shown or shared as plain words", () => {
    const plain = [
      ...TOOLS.flatMap((tool) => [tool.intro, tool.short, ...tool.steps.map((step) => step.text), ...tool.faqs.map((faq) => faq.answer)]),
      ...GUIDES.flatMap((guide) => [guide.title, guide.description, guide.excerpt]),
      ...Object.values(TOOL_BODIES).flatMap((body) => [body.title, body.intro]),
      ...articles.flatMap(([, body]) => [...body.faqs.flatMap((faq) => [faq.question, faq.answer]), ...body.sections.map((item) => item.heading)]),
    ];
    for (const text of plain) expect(splitLinks(text)).toEqual(text ? [text] : []);
  });
});
