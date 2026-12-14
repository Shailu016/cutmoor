import { describe, expect, it } from "vitest";
import { TOOLS } from "../lib/tools";
import { isMinorTool, MINOR_TOOLS } from "../lib/tool-tiers";
import {
  getToolBody,
  hasToolBody,
  loadToolBody,
  mergeFaqs,
  primeToolBodies,
  toolFaqs,
} from "./tool-content";
import { TOOL_BODIES } from "./tool-content.server";
import type { ToolBody } from "./types";

const CORE_TOOLS = ["compress", "resize", "trim", "convert", "compress-image"];

describe("long-form tool content", () => {
  // A page search engines and the ad program may use needs something of its own to say; the rest are kept out of both.
  it("gives an article to every tool that is open to search engines, and to no other", () => {
    expect(Object.keys(TOOL_BODIES).sort()).toEqual(TOOLS.map((tool) => tool.slug).filter((slug) => !isMinorTool(slug)).sort());
  });

  it("lists only real tools as minor", () => {
    for (const slug of MINOR_TOOLS) expect(TOOLS.some((tool) => tool.slug === slug), slug).toBe(true);
  });

  it("keeps every article distinct, complete and free of lab wording", () => {
    const seen = new Map<string, string>();
    for (const [slug, body] of Object.entries(TOOL_BODIES)) {
      const text = JSON.stringify(body);
      expect(text.split(/\s+/).length, slug).toBeGreaterThan(200);
      expect(body.sections.some((section) => section.table), slug).toBe(true);
      expect(text, slug).not.toMatch(/@[A-Z0-9]+@|not (been )?(tested|verified)|TODO/i);
      for (const part of [body.title, body.intro, ...body.sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.bullets ?? [])])]) {
        expect(seen.get(part), `${slug}: ${part}`).toBeUndefined();
        seen.set(part, slug);
      }
      for (const { table } of body.sections) for (const row of table?.rows ?? []) expect(row.length, slug).toBe(table!.headers.length);
    }
  });

  it("serves the core tools from both browser and server registries", () => {
    for (const slug of CORE_TOOLS) {
      expect(hasToolBody(slug), slug).toBe(true);
      expect(TOOL_BODIES[slug], slug).toBeDefined();
    }
    expect(hasToolBody("not-a-tool")).toBe(false);
  });

  it("loads a body as data and caches it", async () => {
    const body = await loadToolBody("compress");
    expect(body?.sections.length).toBeGreaterThan(0);
    expect(getToolBody("compress")).toBe(body);
    await expect(loadToolBody("not-a-tool")).resolves.toBeUndefined();
  });

  it("gives every core tool a substantial, distinct article", () => {
    const intros = new Set<string>();
    const paragraphs = new Set<string>();
    for (const slug of CORE_TOOLS) {
      const body = TOOL_BODIES[slug];
      intros.add(body.intro);
      expect(body.title.length, slug).toBeGreaterThan(30);
      expect(body.sections.length, slug).toBeGreaterThanOrEqual(6);
      expect(body.faqs.length, slug).toBeGreaterThanOrEqual(7);
      expect(body.sections.some((section) => section.table), slug).toBe(true);
      expect(body.sections.some((section) => section.callout), slug).toBe(true);
      expect(JSON.stringify(body), slug).not.toMatch(/TODO|TBD/i);

      const localHeadings = body.sections.map((section) => section.heading);
      expect(new Set(localHeadings).size, slug).toBe(localHeadings.length);
      for (const section of body.sections) {
        expect(section.paragraphs.length, `${slug}: ${section.heading}`).toBeGreaterThan(0);
        for (const paragraph of section.paragraphs) {
          expect(paragraphs.has(paragraph), `${slug}: duplicated paragraph`).toBe(false);
          paragraphs.add(paragraph);
        }
        if (section.table) {
          for (const row of section.table.rows) {
            expect(row.length, `${slug}: ${section.heading}`).toBe(section.table.headers.length);
          }
        }
      }
    }
    expect(intros.size).toBe(CORE_TOOLS.length);
  });

  it("adds FAQs without asking an existing tool-index question again", () => {
    const key = (question: string) => question.trim().replace(/\s+/g, " ").replace(/[?!.]+$/, "").toLowerCase();
    for (const slug of CORE_TOOLS) {
      const tool = TOOLS.find((item) => item.slug === slug)!;
      const existing = new Set(tool.faqs.map((faq) => key(faq.question)));
      for (const faq of TOOL_BODIES[slug].faqs) {
        expect(existing.has(key(faq.question)), `${slug}: ${faq.question}`).toBe(false);
        expect(faq.question.trim().endsWith("?"), `${slug}: ${faq.question}`).toBe(true);
        expect(faq.answer.trim().length, `${slug}: ${faq.question}`).toBeGreaterThan(40);
      }
    }
  });
});

describe("FAQ merging", () => {
  it("keeps the first answer and removes case, spacing, and terminal-punctuation duplicates", () => {
    const first = { question: "Does this keep sound?", answer: "The first answer." };
    const second = { question: "  does   this keep sound ? ", answer: "A duplicate answer." };
    const third = { question: "Can I cancel?", answer: "Yes, from the output panel." };
    expect(mergeFaqs([first, second], [third])).toEqual([first, third]);
  });

  it("merges visible and structured-data FAQs from the same primed body", () => {
    const body: ToolBody = {
      title: "Test article",
      intro: "Test introduction.",
      sections: [],
      faqs: [{ question: "What is the output?", answer: "An MP4 file with H.264 video and AAC audio." }],
    };
    primeToolBodies({ trim: body });
    const tool = TOOLS.find((item) => item.slug === "trim")!;
    const merged = toolFaqs("trim", tool.faqs);
    expect(merged).toHaveLength(tool.faqs.length + 1);
    expect(merged.at(-1)).toEqual(body.faqs[0]);
  });
});
