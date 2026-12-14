import { renderToStaticMarkup } from "react-dom/server";
import { Route, Routes, StaticRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { primeToolBodies, toolFaqs } from "../content/tool-content";
import { TOOL_BODIES } from "../content/tool-content.server";
import { toolBySlug } from "../lib/tools";
import { ToolPage } from "./ToolPage";

function renderTool(slug: string) {
  return renderToStaticMarkup(
    <StaticRouter location={`/tools/${slug}`}>
      <Routes>
        <Route path="tools/:slug" element={<ToolPage />} />
      </Routes>
    </StaticRouter>,
  );
}

describe("ToolPage long-form loading", () => {
  it("keeps the tool usable and shows an accessible placeholder before its article arrives", () => {
    const html = renderTool("compress");
    expect(html).toContain("Drop a file here, or click to choose");
    expect(html).toContain("Loading the detailed guide…");
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('role="status"');
  });

  it("does not add an article placeholder to tools without long-form content", () => {
    const html = renderTool("meme-maker");
    expect(html).not.toContain("Loading the detailed guide…");
    expect(html).toContain("Meme maker: common questions");
  });

  it("renders the complete article and merged FAQs when primed for prerendering", () => {
    primeToolBodies(TOOL_BODIES);
    const html = renderTool("compress");
    expect(html).not.toContain("Loading the detailed guide…");
    expect(html).toContain(TOOL_BODIES.compress.title);
    const expectedFaqs = toolFaqs("compress", toolBySlug("compress")!.faqs);
    expect(html.match(/<summary>/g)).toHaveLength(expectedFaqs.length);
  });
});
