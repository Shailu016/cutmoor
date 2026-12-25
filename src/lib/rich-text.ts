import type { GuideSection } from "../content/types";
import { TOOLS } from "./tools";

/** Article text is plain, except that a link may be written as [words](/tools/trim) or [words](https://…). */
export interface TextLink {
  label: string;
  href: string;
}

/** Splits "Try [Trim video](/tools/trim) first." into its plain parts and its links. */
export function splitLinks(text: string): (string | TextLink)[] {
  const parts: (string | TextLink)[] = [];
  let last = 0;
  for (const match of text.matchAll(/\[([^\]]+)\]\((\/[^)\s]*|https:\/\/[^)\s]+)\)/g)) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push({ label: match[1], href: match[2] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

const slugOf = new Map(TOOLS.map((tool) => [tool.name, tool.slug]));
// Longer names first, so "Compress video" is never taken for a shorter name inside it.
const TOOL_NAMES = new RegExp(`\\b(${[...slugOf.keys()].sort((a, b) => b.length - a.length).map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "g");

/**
 * Turns the first mention of each other tool, by its exact name, into a link to it, so a reader can go straight there
 * and search engines see how the pages belong together. `self` is the tool the page is about, which is never linked.
 */
export function linkTools(sections: GuideSection[], self?: string): GuideSection[] {
  const linked = new Set<string | undefined>([self]);
  for (const section of sections)
    for (const text of [...section.paragraphs, ...(section.bullets ?? [])])
      for (const part of splitLinks(text)) if (typeof part !== "string") linked.add(part.href.match(/^\/tools\/([^/?#]+)/)?.[1]);

  const link = (text: string) =>
    splitLinks(text)
      .map((part) =>
        typeof part !== "string"
          ? `[${part.label}](${part.href})`
          : part.replace(TOOL_NAMES, (name) => {
              const slug = slugOf.get(name);
              if (linked.has(slug)) return name;
              linked.add(slug);
              return `[${name}](/tools/${slug})`;
            }),
      )
      .join("");
  return sections.map((section) => ({ ...section, paragraphs: section.paragraphs.map(link), bullets: section.bullets?.map(link) }));
}
