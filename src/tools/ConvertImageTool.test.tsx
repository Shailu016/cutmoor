import { act, createElement } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseImageConversionPreset } from "../lib/image-conversions";
import type { SourceKind } from "../lib/image";
import { ConvertImageTool } from "./ConvertImageTool";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const mocks = vi.hoisted(() => ({
  ready: false,
  kind: "webp" as SourceKind,
  selectFile: vi.fn(),
  clear: vi.fn(),
  run: vi.fn(),
  cancel: vi.fn(),
}));

vi.mock("../hooks/useImageEncoderSupport", () => ({
  useImageEncoderSupport: () => ({ jpeg: true, png: true, webp: true }),
}));

vi.mock("../hooks/useImageJob", () => ({
  useImageJob: () => ({
    file: mocks.ready
      ? { name: `source.${mocks.kind === "jpeg" ? "jpg" : mocks.kind}`, size: 1234, type: `image/${mocks.kind === "jpeg" ? "jpeg" : mocks.kind}` }
      : null,
    meta: mocks.ready ? { width: 400, height: 300, kind: mocks.kind, hasAlpha: false } : null,
    phase: mocks.ready ? "ready" : "idle",
    progress: 0,
    loadingNote: "Reading the image…",
    result: null,
    error: null,
    sourcePreview: null,
    source: null,
    startedAt: null,
    wasCancelled: false,
    selectFile: mocks.selectFile,
    clear: mocks.clear,
    run: mocks.run,
    cancel: mocks.cancel,
  }),
}));

const ANY_IMAGE = "image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,image/svg+xml,image/heic,image/heif";
const view = (location: string) => createElement(StaticRouter, { location }, createElement(ConvertImageTool));

let container: HTMLDivElement;
let root: Root | undefined;

beforeEach(() => {
  mocks.ready = false;
  mocks.kind = "webp";
  mocks.selectFile.mockReset();
  mocks.clear.mockReset().mockImplementation(() => {
    mocks.ready = false;
  });
  mocks.run.mockReset();
  mocks.cancel.mockReset();
  container = document.createElement("div");
  document.body.appendChild(container);
});

afterEach(async () => {
  if (root) await act(async () => root?.unmount());
  root = undefined;
  container.remove();
  vi.restoreAllMocks();
});

async function mount(location: string): Promise<void> {
  root = createRoot(container);
  await act(async () => root?.render(view(location)));
}

async function navigate(location: string): Promise<void> {
  await act(async () => root?.render(view(location)));
}

function fileAccept(): string | null {
  return container.querySelector<HTMLInputElement>('input[type="file"]')?.getAttribute("accept") ?? null;
}

function outputButton(label: string): HTMLButtonElement {
  const button = [...container.querySelectorAll<HTMLButtonElement>("button")].find(
    (candidate) => candidate.textContent?.trim() === label,
  );
  if (!button) throw new Error(`no output button named ${label}`);
  return button;
}

async function drop(file: File): Promise<void> {
  const dropzone = container.querySelector<HTMLElement>(".dropzone");
  if (!dropzone) throw new Error("no dropzone");
  const event = new Event("drop", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "dataTransfer", { value: { files: [file] } });
  await act(async () => dropzone.dispatchEvent(event));
}

describe("image conversion query presets", () => {
  it.each([
    ["webp", "jpg", "webp", "jpeg"],
    ["png", "jpg", "png", "jpeg"],
    ["jpg", "png", "jpeg", "png"],
    ["svg", "png", "svg", "png"],
    ["avif", "jpg", "avif", "jpeg"],
  ])("validates from=%s and to=%s", (from, to, source, output) => {
    expect(parseImageConversionPreset(`?from=${from}&to=${to}`)).toMatchObject({ source, output });
  });

  it("accepts JPEG aliases and every whitelisted output", () => {
    expect(parseImageConversionPreset("?from=jpeg&to=jpeg")).toMatchObject({
      source: "jpeg",
      from: "jpg",
      to: "jpg",
      output: "jpeg",
      accept: "image/jpeg,.jpg,.jpeg",
    });
    expect(parseImageConversionPreset("?from=png&to=webp")?.output).toBe("webp");
  });

  it.each(["__proto__", "constructor", "toString", "valueOf"])("rejects prototype-chain key %s in either position", (key) => {
    expect(parseImageConversionPreset(`?from=${key}&to=png`)).toBeNull();
    expect(parseImageConversionPreset(`?from=png&to=${key}`)).toBeNull();
  });

  it.each([
    "",
    "?from=webp",
    "?to=png",
    "?from=pdf&to=png",
    "?from=png&to=avif",
    "?from=javascript:alert(1)&to=png",
  ])("ignores an invalid or partial preset: %s", (search) => {
    expect(parseImageConversionPreset(search)).toBeNull();
  });

  it("keeps the server and first client render generic, then applies the preset after mount", async () => {
    const location = "/tools/convert-image/?from=webp&to=png";
    const html = renderToString(view(location));
    container.innerHTML = html;
    expect(fileAccept()).toBe(ANY_IMAGE);

    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await act(async () => {
      root = hydrateRoot(container, view(location));
    });

    expect(fileAccept()).toBe("image/webp,.webp");
    expect(errors).not.toHaveBeenCalled();
  });

  it("preselects the requested output without removing the other formats", async () => {
    mocks.ready = true;
    await mount("/tools/convert-image/?from=svg&to=png");

    expect(outputButton("JPG").getAttribute("aria-pressed")).toBe("false");
    expect(outputButton("PNG").getAttribute("aria-pressed")).toBe("true");
    expect(outputButton("WebP").getAttribute("aria-pressed")).toBe("false");
    expect(mocks.clear).not.toHaveBeenCalled();
  });

  it("remains a complete generic converter with no query parameters", async () => {
    mocks.ready = true;
    await mount("/tools/convert-image/");

    expect(outputButton("JPG").getAttribute("aria-pressed")).toBe("true");
    expect(outputButton("PNG").disabled).toBe(false);
    expect(outputButton("WebP").disabled).toBe(false);
  });

  it("falls back to the complete generic converter for an invalid query", async () => {
    await mount("/tools/convert-image/?from=unknown&to=png");
    expect(fileAccept()).toBe(ANY_IMAGE);
  });

  it("shows all five canonical popular conversion links", async () => {
    await mount("/tools/convert-image/");
    const links = [...container.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Popular image conversions"] a')];
    expect(links.map((link) => [link.textContent?.trim(), link.getAttribute("href")])).toEqual([
      ["WebP to JPG", "/tools/convert-image/?from=webp&to=jpg"],
      ["PNG to JPG", "/tools/convert-image/?from=png&to=jpg"],
      ["JPG to PNG", "/tools/convert-image/?from=jpg&to=png"],
      ["SVG to PNG", "/tools/convert-image/?from=svg&to=png"],
      ["AVIF to JPG", "/tools/convert-image/?from=avif&to=jpg"],
    ]);
  });
});

describe("preset source contract", () => {
  it("keeps the loaded file when only the requested output changes", async () => {
    mocks.ready = true;
    await mount("/tools/convert-image/?from=webp&to=jpg");

    await navigate("/tools/convert-image/?from=webp&to=png");

    expect(mocks.clear).not.toHaveBeenCalled();
    expect(container.querySelector(".file-card")).not.toBeNull();
    expect(outputButton("PNG").getAttribute("aria-pressed")).toBe("true");
  });

  it("clears the loaded file and result state when the preset source changes", async () => {
    mocks.ready = true;
    await mount("/tools/convert-image/?from=webp&to=jpg");

    await navigate("/tools/convert-image/?from=png&to=jpg");

    expect(mocks.clear).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".file-card")).toBeNull();
    expect(fileAccept()).toBe("image/png,.png");
  });

  it("rejects an incompatible drag/drop and explains the accepted source", async () => {
    await mount("/tools/convert-image/?from=webp&to=jpg");

    await drop(new File(["png"], "photo.png", { type: "image/png" }));

    expect(mocks.selectFile).not.toHaveBeenCalled();
    expect(mocks.clear).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("accepts WebP files");
    expect(container.querySelector(".file-card")).toBeNull();
  });

  it("accepts a matching drag/drop and clears a previous selection error", async () => {
    await mount("/tools/convert-image/?from=webp&to=jpg");
    await drop(new File(["png"], "photo.png", { type: "image/png" }));
    const webp = new File(["webp"], "photo.webp", { type: "image/webp" });

    await drop(webp);

    expect(mocks.selectFile).toHaveBeenCalledWith(webp);
    expect(container.querySelector('[role="alert"]')).toBeNull();
  });

  it("keeps generic mode flexible for any supported source", async () => {
    await mount("/tools/convert-image/");
    const png = new File(["png"], "photo.png", { type: "image/png" });

    await drop(png);

    expect(mocks.selectFile).toHaveBeenCalledWith(png);
    expect(mocks.clear).not.toHaveBeenCalled();
  });
});
