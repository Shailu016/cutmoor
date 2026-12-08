import { Search } from "lucide-react";
import { useState } from "react";
import { searchTools } from "../lib/tool-search";
import { kindLabel, TOOL_CATEGORIES, TOOLS, toolsInCategory, type ToolDef } from "../lib/tools";
import { NavLink } from "./Link";
import { NoToolMatch } from "./NoToolMatch";

function Item({ tool }: { tool: ToolDef }) {
  return (
    <NavLink to={`/tools/${tool.slug}`} className="mobile-link">
      {tool.name}
    </NavLink>
  );
}

/** The tools in the phone menu: a search first, then the groups, closed, so the menu fits on a screen or two. */
export function MobileToolList() {
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;
  const found = searching ? searchTools(TOOLS, query) : [];

  return (
    <>
      <label className="search-field mobile-search">
        <Search size={16} aria-hidden="true" />
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tools" aria-label="Search tools in the menu" />
      </label>
      {searching ? (
        <div className="mobile-nav-group">
          {found.length > 0 ? (
            found.map((tool) => <Item key={tool.slug} tool={tool} />)
          ) : (
            <p role="status">
              <NoToolMatch query={query} />
            </p>
          )}
        </div>
      ) : (
        TOOL_CATEGORIES.map((category) => (
          <details className="mobile-fold" key={category.id}>
            <summary>
              {kindLabel(category.kind)} · {category.label}
            </summary>
            {toolsInCategory(category).map((tool) => (
              <Item key={tool.slug} tool={tool} />
            ))}
          </details>
        ))
      )}
    </>
  );
}
