import { describe, expect, it } from "vitest";
import { primeToolBodies } from "../content/tool-content";
import { TOOL_BODIES } from "../content/tool-content.server";
import { TOOLS } from "./tools";
import { jsonLdForPath } from "./seo";

describe("tool FAQ JSON-LD", () => {
  it("includes merged long-form questions exactly once", () => {
    primeToolBodies(TOOL_BODIES);
    for (const slug of ["compress", "resize", "trim", "convert", "compress-image"]) {
      const graph = jsonLdForPath(`/tools/${slug}`)["@graph"] as Record<string, unknown>[];
      const faq = graph.find((item) => item["@type"] === "FAQPage") as {
        mainEntity: Array<{ name: string }>;
      };
      const tool = TOOLS.find((item) => item.slug === slug)!;
      expect(faq.mainEntity).toHaveLength(tool.faqs.length + TOOL_BODIES[slug].faqs.length);
      const names = faq.mainEntity.map((question) => question.name);
      expect(new Set(names).size).toBe(names.length);
    }
  });
});
