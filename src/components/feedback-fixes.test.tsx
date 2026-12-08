import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { searchTools } from "../lib/tool-search";
import { TOOLS } from "../lib/tools";
import { MobileToolList } from "./MobileToolList";
import { NoToolMatch } from "./NoToolMatch";
import { ResultSummary } from "./ResultSummary";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | null = null;

function render(node: ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  act(() => root!.render(node));
}

afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = "";
});

const status = () => document.querySelector('[role="status"]')?.textContent ?? "";

const file = (bytes: number) => ({ name: "a.mp4", bytes, format: "MP4" });

describe("a trimmed clip", () => {
  it("says what was kept instead of claiming a percentage saving", () => {
    render(<ResultSummary original={file(3000)} processed={file(400)} processMs={10} cut={{ keptSeconds: 2, totalSeconds: 6 }} />);
    expect(status()).toContain("Kept 0:02 of 0:06");
    expect(document.body.textContent).not.toContain("% smaller");
    expect(document.body.textContent).toContain("re-encoded");
  });

  it("still warns when the result is larger", () => {
    render(<ResultSummary original={file(400)} processed={file(900)} processMs={10} cut={{ keptSeconds: 5, totalSeconds: 6 }} />);
    expect(status()).toContain("larger");
  });
});

describe("an empty search", () => {
  it("offers to ask for the tool by email", () => {
    render(<NoToolMatch query="upscale" />);
    expect(document.querySelector("a")?.getAttribute("href")).toBe("mailto:hello@cutmoor.com?subject=Tool%20request%3A%20upscale");
  });
});

describe("the phone menu", () => {
  it("starts folded and finds a tool by search", () => {
    render(
      <MemoryRouter>
        <MobileToolList />
      </MemoryRouter>,
    );
    expect([...document.querySelectorAll("details")].every((fold) => !fold.open)).toBe(true);
    const input = document.querySelector("input")!;
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "heic to jpg");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect([...document.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual(["/tools/heic-to-jpg/"]);
  });
});

describe("what the feedback searched for", () => {
  it("really finds nothing, so the request message shows", () => {
    expect(searchTools(TOOLS, "upscale")).toEqual([]);
  });
});
