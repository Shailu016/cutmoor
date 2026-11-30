import { useEffect, useState } from "react";
import type { GuideFaq, ToolBody } from "./types";

/**
 * Tool articles are route-sized chunks, just like guide bodies. The server
 * build primes them before rendering; direct visits preload the right one
 * before hydration (see main.tsx).
 */
const loaders = import.meta.glob<ToolBody>("./tools/*/body.ts", { import: "body" });

const cache = new Map<string, ToolBody>();
const pending = new Map<string, Promise<ToolBody | undefined>>();

const keyFor = (slug: string) => `./tools/${slug}/body.ts`;

export function hasToolBody(slug: string): boolean {
  return Boolean(loaders[keyFor(slug)]);
}

/** Used by the prerenderer to make every tool article available before rendering. */
export function primeToolBodies(bodies: Record<string, ToolBody>): void {
  for (const [slug, body] of Object.entries(bodies)) cache.set(slug, body);
}

/** The already-loaded body. This never starts a download. */
export function getToolBody(slug: string): ToolBody | undefined {
  return cache.get(slug);
}

export function loadToolBody(slug: string): Promise<ToolBody | undefined> {
  const cached = cache.get(slug);
  if (cached) return Promise.resolve(cached);
  const existing = pending.get(slug);
  if (existing) return existing;
  const loader = loaders[keyFor(slug)];
  if (!loader) return Promise.resolve(undefined);
  const request = loader()
    .then((body) => {
      cache.set(slug, body);
      return body;
    })
    .catch(() => undefined)
    .finally(() => pending.delete(slug));
  pending.set(slug, request);
  return request;
}

export interface ToolArticleState {
  body: ToolBody | undefined;
  status: "none" | "loading" | "ready" | "error";
}

function initialState(slug: string): ToolArticleState & { slug: string } {
  const body = getToolBody(slug);
  return { slug, body, status: body ? "ready" : hasToolBody(slug) ? "loading" : "none" };
}

/** Loads on client-side navigation, while remaining hydration-safe when primed. */
export function useToolArticle(slug: string): ToolArticleState {
  const [state, setState] = useState(() => initialState(slug));

  useEffect(() => {
    let cancelled = false;
    const known = getToolBody(slug);
    if (known) {
      setState({ slug, body: known, status: "ready" });
      return;
    }
    if (!hasToolBody(slug)) {
      setState({ slug, body: undefined, status: "none" });
      return;
    }
    setState({ slug, body: undefined, status: "loading" });
    void loadToolBody(slug).then((loaded) => {
      if (!cancelled) setState({ slug, body: loaded, status: loaded ? "ready" : "error" });
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // A route can change before the effect runs. Derive the new route's state now
  // rather than rendering the previous tool's article for one frame.
  return state.slug === slug ? state : initialState(slug);
}

export function useToolBody(slug: string): ToolBody | undefined {
  return useToolArticle(slug).body;
}

const questionKey = (question: string) =>
  question.trim().replace(/\s+/g, " ").replace(/\s*[?!.]+\s*$/, "").toLocaleLowerCase("en");

/** Keep the first answer when two sources ask the same question with different spacing or capitals. */
export function mergeFaqs(...groups: ReadonlyArray<readonly GuideFaq[]>): GuideFaq[] {
  const seen = new Set<string>();
  const merged: GuideFaq[] = [];
  for (const faq of groups.flat()) {
    const key = questionKey(faq.question);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push(faq);
  }
  return merged;
}

/** One merge path for visible FAQs, FAQPage JSON-LD, and the LLM reference. */
export function toolFaqs(slug: string, baseFaqs: readonly GuideFaq[]): GuideFaq[] {
  return mergeFaqs(baseFaqs, getToolBody(slug)?.faqs ?? []);
}
