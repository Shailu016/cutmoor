import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GuideSection } from "../content/types";
import { ContentFaqs, ContentSection } from "./ContentSection";

const section: GuideSection = {
  heading: "Choose crop or pad",
  paragraphs: ["Crop removes the overflow.", "Pad keeps the whole frame."],
  bullets: ["Check the preview.", "Watch the full export."],
  table: {
    headers: ["Mode", "Result"],
    rows: [["Crop", "Full frame"], ["Pad", "Black bars"]],
    caption: "Both modes preserve aspect ratio.",
  },
  callout: "The crop stays centred.",
};

describe("ContentSection", () => {
  it("renders shared long-form content with accessible table headers and a stable anchor", () => {
    const html = renderToStaticMarkup(<ContentSection section={section} />);
    expect(html).toContain('id="choose-crop-or-pad"');
    expect(html).toContain("<h2>Choose crop or pad</h2>");
    expect(html).toContain('scope="col"');
    expect(html).toContain("<table>");
    expect(html).toContain("Both modes preserve aspect ratio.");
    expect(html).toContain('class="callout"');
    expect(html).toContain("The crop stays centred.");
  });

  it("renders a semantic FAQ list and omits an empty one", () => {
    const html = renderToStaticMarkup(
      <ContentFaqs
        heading="Tool questions"
        faqs={[{ question: "Can I move the crop?", answer: "No. The centre is fixed." }]}
      />,
    );
    expect(html).toContain("<h2>Tool questions</h2>");
    expect(html).toContain("<details");
    expect(html).toContain("<summary>Can I move the crop?</summary>");
    expect(renderToStaticMarkup(<ContentFaqs faqs={[]} />)).toBe("");
  });
});
