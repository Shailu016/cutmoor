import type { FormatEntry, ToolCompat } from "../lib/formats";
import type { ToolPageText } from "./tool-pages";

/** Shorthand for the page text of the later tools, so each entry holds only what differs. */

export const ok = (...labels: string[]): FormatEntry[] => labels.map((label) => ({ label, status: "supported" }));

export function page(input: {
  title: string;
  description: string;
  intro: string;
  steps: [string, string][];
  faqs: [string, string][];
  compat: Partial<ToolCompat> & Pick<ToolCompat, "inputs" | "outputs" | "codecs">;
}): ToolPageText {
  return {
    title: input.title,
    description: input.description,
    intro: input.intro,
    steps: input.steps.map(([name, text]) => ({ name, text })),
    faqs: input.faqs.map(([question, answer]) => ({ question, answer })),
    compat: {
      resolutions: "The source size is kept unless a setting changes it.",
      metadata: "Tags in the source are not guaranteed to be copied.",
      limitations: ["Everything is held in memory while it is processed, so very large files can fail, especially on phones."],
      ...input.compat,
    },
  };
}
