import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import { Link } from "./Link";
import { NoToolMatch } from "./NoToolMatch";
import { searchTools } from "../lib/tool-search";
import { kindLabel, toolBySlug, TOOLS, type ToolDef, type ToolKind } from "../lib/tools";

type Tab = "all" | ToolKind;

const TABS: Tab[] = ["all", "video", "image", "audio"];

// Shown before anything is typed: the jobs most visitors come for, most common first.
const STARTERS: Record<Tab, string[]> = {
  all: ["compress", "compress-image", "trim", "heic-to-jpg", "resize", "audio", "auto-captions", "convert-image"],
  video: ["compress", "trim", "resize", "auto-captions", "convert", "merge-videos", "mute-video", "gif-to-mp4"],
  image: ["compress-image", "heic-to-jpg", "convert-image", "resize-image", "crop-image", "remove-photo-metadata", "blur-image", "image-to-pdf"],
  audio: ["audio", "audio-converter", "compress-audio", "audio-cutter", "join-audio", "change-volume", "remove-silence", "voice-recorder"],
};

const LIMIT = 8;

const count = (tab: Tab) => (tab === "all" ? TOOLS.length : TOOLS.filter((tool) => tool.kind === tab).length);
const tabLabel = (tab: Tab) => (tab === "all" ? "All" : tab === "image" ? "Photo" : kindLabel(tab));

/**
 * Finds any of the tools by name or by the job in plain words. A combobox: arrow keys move through the results,
 * Enter opens one, and every result is also an ordinary link.
 */
export function ToolFinder({ autoFocus = false, onPick, label = "Find a tool" }: { autoFocus?: boolean; onPick?: () => void; label?: string }) {
  const navigate = useNavigate();
  const id = useId();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [active, setActive] = useState(0);

  const results = useMemo<ToolDef[]>(() => {
    const pool = TOOLS.filter((tool) => tab === "all" || tool.kind === tab);
    if (!query.trim()) return STARTERS[tab].map(toolBySlug).filter((tool): tool is ToolDef => Boolean(tool));
    return searchTools(pool, query).slice(0, LIMIT);
  }, [query, tab]);

  const open = (tool: ToolDef) => {
    onPick?.();
    navigate(`/tools/${tool.slug}`);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) => (index + step + results.length) % results.length);
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      open(results[active]);
    }
  };

  const optionId = (index: number) => `${id}-opt-${index}`;
  const searching = query.trim().length > 0;

  return (
    <div className="finder">
      <label className="finder-bar">
        <Search size={20} aria-hidden="true" />
        <span className="sr-only">{label}</span>
        <input
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={results[active] ? optionId(active) : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          // The dialog version opens because someone asked to search, so the box takes the focus at once.
          autoFocus={autoFocus}
          value={query}
          placeholder={`Search ${TOOLS.length} tools — try “compress for WhatsApp”`}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
        <kbd aria-hidden="true">↵</kbd>
      </label>

      <div className="finder-tabs" role="group" aria-label="Kind of file">
        {TABS.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={tab === value}
            onClick={() => {
              setTab(value);
              setActive(0);
            }}
          >
            {tabLabel(value)} <span>{count(value)}</span>
          </button>
        ))}
      </div>

      <p className="finder-caption" aria-live="polite">
        {searching ? (results.length ? `${results.length} ${results.length === 1 ? "match" : "best matches"}` : "") : "Most used"}
      </p>

      {results.length === 0 ? (
        <div className="finder-empty">
          <NoToolMatch query={query} />
        </div>
      ) : (
        <ul className="finder-list" id={`${id}-list`} role="listbox" aria-label="Tools">
          {results.map((tool, index) => (
            <li
              key={tool.slug}
              id={optionId(index)}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
            >
              <Link to={`/tools/${tool.slug}`} tabIndex={-1} onClick={() => onPick?.()}>
                <strong>{tool.name}</strong>
                <span>{tool.short}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p className="finder-keys" aria-hidden="true">
        <kbd>↑</kbd>
        <kbd>↓</kbd> move · <kbd>↵</kbd> open
      </p>
    </div>
  );
}
