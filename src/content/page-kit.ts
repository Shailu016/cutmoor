import type { FormatEntry, ToolCompat } from "../lib/formats";
import type { ToolPageText } from "./tool-pages";

/** Shorthand for the page text of the later tools, so each entry holds only what differs. */
const BROWSER = "A current desktop or mobile browser with WebAssembly. Checked in desktop Chrome on Windows; other browsers and phones are not tested yet.";

export const ok = (...labels: string[]): FormatEntry[] => labels.map((label) => ({ label, status: "supported" }));

export const privacy = (thing: string) => ({
  question: `Is my ${thing} uploaded?`,
  answer: `No. The work is done inside this page, on your own device. The ${thing} is read from your disk and the result is saved back to it. The page may download program files once, but your ${thing} is never uploaded.`,
});

export function page(input: {
  title: string;
  description: string;
  intro: string;
  steps: [string, string][];
  faqs: [string, string][];
  thing: string;
  compat: Partial<ToolCompat> & Pick<ToolCompat, "inputs" | "outputs" | "codecs" | "maxTested">;
  browser?: string;
}): ToolPageText {
  return {
    title: input.title,
    description: input.description,
    intro: input.intro,
    steps: input.steps.map(([name, text]) => ({ name, text })),
    faqs: [...input.faqs.map(([question, answer]) => ({ question, answer })), privacy(input.thing)],
    compat: {
      resolutions: "The source size is kept unless a setting changes it.",
      metadata: "Tags in the source are not guaranteed to be copied.",
      limitations: ["Everything is held in memory while it is processed, so very large files can fail, especially on phones."],
      ...input.compat,
    },
    browser: input.browser ?? BROWSER,
  };
}
