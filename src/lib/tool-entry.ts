import type { PageGroup, ToolDef, ToolKind } from "./tools";

type Entry = Pick<ToolDef, "slug" | "name" | "short" | "icon" | "accent" | "keywords" | "related">;

/** A later tool's catalogue entry. Its title, description and page text load with its page. */
export const entry = (kind: ToolKind, pages: PageGroup, fields: Entry): ToolDef => ({ ...fields, kind, pages, title: "", description: "", intro: "", steps: [], faqs: [] });
