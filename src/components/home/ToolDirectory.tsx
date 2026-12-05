import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { searchTools } from "../../lib/tool-search";
import { AUDIO_TOOLS, IMAGE_TOOLS, TOOL_CATEGORIES, TOOLS, toolsInCategory, VIDEO_TOOLS, type ToolKind } from "../../lib/tools";
import { Link } from "../Link";
import { ToolIcon } from "../ToolIcon";

const KINDS: { kind: ToolKind; id: string; title: string; count: number }[] = [
  { kind: "video", id: "video-tools-home", title: "Video and GIF", count: VIDEO_TOOLS.length },
  { kind: "image", id: "image-tools", title: "Images", count: IMAGE_TOOLS.length },
  { kind: "audio", id: "audio-tools-home", title: "Audio", count: AUDIO_TOOLS.length },
];

/**
 * Every tool, once, grouped by what it works on and then by job. Searching only hides rows, so all the links stay in the
 * page for people without scripts and for search engines.
 */
export function ToolDirectory() {
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;
  const found = new Set(searchTools(TOOLS, query).map((tool) => tool.slug));

  return (
    <section className="shell lp-section" id="tools" aria-labelledby="directory-heading">
      <div className="lp-head">
        <h2 id="directory-heading">All {TOOLS.length} tools</h2>
        <label className="search-field">
          <Search size={16} aria-hidden="true" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “remove sound” or “jpg to png”" aria-label="Search tools" />
        </label>
      </div>
      <nav className="lp-kinds" aria-label="Tool groups">
        {KINDS.map((group) => (
          <a key={group.kind} href={`#${group.id}`}>
            {group.title} <span>{group.count}</span>
          </a>
        ))}
        <Link to="/tools">
          Tools by problem <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </nav>
      <p className="lp-found" role="status">
        {searching && (found.size === 0 ? "No tool matches. Try a shorter search." : `${found.size} ${found.size === 1 ? "tool" : "tools"} found`)}
      </p>

      {KINDS.map((group) => {
        const categories = TOOL_CATEGORIES.filter((category) => category.kind === group.kind);
        const hidden = !categories.some((category) => category.slugs.some((slug) => found.has(slug)));
        return (
          <div key={group.kind} className="lp-group" id={group.id} hidden={hidden}>
            <h3>{group.title}</h3>
            <div className="lp-categories">
              {categories.map((category) => {
                const tools = toolsInCategory(category);
                return (
                  <div key={category.id} hidden={!tools.some((tool) => found.has(tool.slug))}>
                    <h4>{category.label}</h4>
                    <ul>
                      {tools.map((tool) => (
                        <li key={tool.slug} hidden={!found.has(tool.slug)}>
                          <Link to={`/tools/${tool.slug}`}>
                            <ToolIcon icon={tool.icon} size={16} />
                            {tool.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </section>
  );
}
