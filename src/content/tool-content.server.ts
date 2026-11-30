import type { ToolBody } from "./types";

/** Whole tool articles for prerendering and tests only; never imported by the browser entry. */
const bodies = import.meta.glob<ToolBody>("./tools/*/body.ts", { eager: true, import: "body" });

export const TOOL_BODIES: Record<string, ToolBody> = Object.fromEntries(
  Object.entries(bodies).map(([path, body]) => [path.match(/tools\/([^/]+)\/body\.ts$/)![1], body]),
);
