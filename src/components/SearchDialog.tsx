import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Search, X } from "lucide-react";
import { ToolFinder } from "./ToolFinder";
import { TOOLS } from "../lib/tools";

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

const OPEN_EVENT = "cutmoor:search";

/** Opens the header search from any other button on the page. */
export const openSearch = () => window.dispatchEvent(new Event(OPEN_EVENT));

/** The header search: a button that opens the tool finder in a dialog. Ctrl K, ⌘K or "/" open it from anywhere. */
export function SearchDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const show = () => {
    if (!dialog.current?.open) dialog.current?.showModal();
    setOpen(true);
  };
  const close = () => dialog.current?.close?.();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const combo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
      if (combo || (event.key === "/" && !typing(event.target))) {
        event.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, show);
    };
  }, []);

  // Moving to another page closes it.
  useEffect(() => close(), [pathname]);

  return (
    <>
      <button type="button" className="header-search" aria-label={`Search ${TOOLS.length} tools`} onClick={show} aria-haspopup="dialog">
        <Search size={16} aria-hidden="true" />
        <span className="header-search-label">Search {TOOLS.length} tools</span>
        <kbd aria-hidden="true">Ctrl K</kbd>
      </button>
      <dialog
        ref={dialog}
        className="search-dialog"
        aria-label="Search tools"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialog.current) close();
        }}
      >
        {open && (
          <div className="search-dialog-body">
            <button type="button" className="search-dialog-close" onClick={close} aria-label="Close search">
              <X size={18} />
            </button>
            <ToolFinder autoFocus onPick={close} />
          </div>
        )}
      </dialog>
    </>
  );
}
