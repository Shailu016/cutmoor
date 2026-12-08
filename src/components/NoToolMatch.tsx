import { SITE } from "../lib/seo";

/**
 * Shown when a search finds nothing. Asking is by email only, because the site never records what visitors type.
 */
export function NoToolMatch({ query }: { query: string }) {
  const subject = encodeURIComponent(`Tool request: ${query.trim().slice(0, 80)}`);
  return (
    <>
      Cutmoor has no tool for that yet. Try a shorter search, or <a href={`mailto:${SITE.email}?subject=${subject}`}>ask for it by email</a>.
    </>
  );
}
