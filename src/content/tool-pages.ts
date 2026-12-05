import { useEffect, useState } from "react";
import { TOOLS, type PageGroup, type ToolFaq } from "../lib/tools";
import { BROWSER_NOTES, TOOL_COMPAT, type ToolCompat } from "../lib/formats";

/**
 * The long text of the later tools (page title, description, introduction, steps, questions, format table). The catalogue in lib/tools.ts
 * carries only what lists and menus need, so adding a tool does not grow every visitor's first download. Each
 * group's text is a separate chunk: loaded with the tool page, primed all at once by the prerenderer and tests.
 */
export interface ToolPageText {
  title: string;
  description: string;
  intro: string;
  steps: { name: string; text: string }[];
  faqs: ToolFaq[];
  compat: ToolCompat;
  browser: string;
}

export type PageGroupText = Record<string, ToolPageText>;

const loaders = import.meta.glob<PageGroupText>("./tool-pages/*.ts", { import: "pages" });
const loaded = new Set<PageGroup>();

export function applyPageText(group: PageGroup, pages: PageGroupText): void {
  for (const [slug, text] of Object.entries(pages)) {
    const tool = TOOLS.find((item) => item.slug === slug);
    if (!tool) continue;
    Object.assign(tool, { title: text.title, description: text.description, intro: text.intro, steps: text.steps, faqs: text.faqs });
    TOOL_COMPAT[slug] = text.compat;
    BROWSER_NOTES[slug] = text.browser;
  }
  loaded.add(group);
}

export function pageGroupFor(slug: string): PageGroup | undefined {
  return TOOLS.find((item) => item.slug === slug)?.pages;
}

export function hasPageText(slug: string): boolean {
  const group = pageGroupFor(slug);
  return !group || loaded.has(group);
}

export async function loadPageText(slug: string): Promise<boolean> {
  const group = pageGroupFor(slug);
  if (!group || loaded.has(group)) return true;
  const loader = loaders[`./tool-pages/${group}.ts`];
  if (!loader) return false;
  try {
    applyPageText(group, await loader());
    return true;
  } catch {
    return false;
  }
}

/** True once the page's text is in the catalogue; loads it on client-side navigation. */
export function usePageText(slug: string): boolean {
  const [, setVersion] = useState(0);
  const ready = hasPageText(slug);
  useEffect(() => {
    if (hasPageText(slug)) return;
    let cancelled = false;
    void loadPageText(slug).then((ok) => {
      if (ok && !cancelled) setVersion((value) => value + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);
  return ready;
}
