import { GUIDE_SOURCES } from "../content/guide-sources";

/** Official documentation for platform limits and time-sensitive recommendations. */
export function GuideSources({ slug }: { slug: string }) {
  const sources = GUIDE_SOURCES[slug] ?? [];
  if (sources.length === 0) return null;
  return (
    <section className="article-section" id="sources">
      <h2>Sources and verification</h2>
      <p>Platform rules change. These official pages were checked on the dates shown:</p>
      <ul className="article-list">
        {sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noopener noreferrer">
              {source.publisher}: {source.title}
            </a>{" "}
            — checked {source.checked}
          </li>
        ))}
      </ul>
    </section>
  );
}
