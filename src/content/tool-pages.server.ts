import type { PageGroup } from "../lib/tools";
import { applyPageText, type PageGroupText } from "./tool-pages";

/** Every group's text at once, for prerendering and tests only; never imported by the browser entry. */
const groups = import.meta.glob<PageGroupText>("./tool-pages/*.ts", { eager: true, import: "pages" });

for (const [path, pages] of Object.entries(groups)) applyPageText(path.match(/tool-pages\/([a-z-]+)\.ts$/)![1] as PageGroup, pages);
