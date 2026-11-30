import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ToolsIndexPage } from "./ToolsIndexPage";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let container: HTMLDivElement;
let root: Root | undefined;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
});

afterEach(async () => {
  if (root) await act(async () => root?.unmount());
  root = undefined;
  container.remove();
  window.history.replaceState({}, "", "/");
});

async function search(query: string): Promise<void> {
  window.history.replaceState({}, "", `/tools/?q=${encodeURIComponent(query)}`);
  root = createRoot(container);
  await act(async () => {
    root?.render(createElement(BrowserRouter, null, createElement(ToolsIndexPage)));
  });
}

function convertImageHref(): string | null {
  const link = [...container.querySelectorAll<HTMLAnchorElement>(".tool-card")].find(
    (candidate) => candidate.querySelector("strong")?.textContent === "Convert image",
  );
  if (!link) throw new Error("no Convert image result");
  return link.getAttribute("href");
}

describe("ToolsIndexPage conversion search links", () => {
  it.each([
    ["jpeg to png", "/tools/convert-image/?from=jpg&to=png"],
    ["WebP to JPG", "/tools/convert-image/?from=webp&to=jpg"],
    ["PNG to JPG", "/tools/convert-image/?from=png&to=jpg"],
    ["SVG to PNG", "/tools/convert-image/?from=svg&to=png"],
    ["AVIF to JPG", "/tools/convert-image/?from=avif&to=jpg"],
  ])('preserves "%s" in the result href', async (query, href) => {
    await search(query);
    expect(convertImageHref()).toBe(href);
  });

  it("keeps a broad image search on the generic hub", async () => {
    await search("webp");
    expect(convertImageHref()).toBe("/tools/convert-image/");
  });
});
