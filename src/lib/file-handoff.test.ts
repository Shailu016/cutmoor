import { describe, expect, it } from "vitest";
import { fileKind, offerFile, takeFile, TOOLS_FOR_KIND } from "./file-handoff";
import { isAdFreePath } from "./ad-free";
import { toolBySlug } from "./tools";

const file = (name: string, type = "") => new File(["x"], name, { type });

describe("fileKind", () => {
  it.each([
    ["clip.MP4", "", "video"],
    ["clip.mkv", "", "video"],
    ["photo.jpg", "image/jpeg", "image"],
    ["IMG_1.HEIC", "", "heic"],
    ["loop.gif", "image/gif", "gif"],
    ["song.mp3", "audio/mpeg", "audio"],
    ["subs.srt", "", "subtitle"],
  ])("reads %s as %s %s", (name, type, kind) => {
    expect(fileKind(file(name, type))).toBe(kind);
  });

  it("does not guess at other files", () => {
    expect(fileKind(file("notes.pdf", "application/pdf"))).toBeNull();
    expect(fileKind(file("README"))).toBeNull();
  });
});

describe("handing a file to a tool page", () => {
  it("gives the file once, and only to the page it was meant for", () => {
    const chosen = file("clip.mp4");
    offerFile(chosen, "compress");
    expect(takeFile("/tools/trim/")).toBeNull();
    expect(takeFile("/tools/compress/")).toBe(chosen);
    expect(takeFile("/tools/compress/")).toBeNull();
  });

  it("offers only real tools, none of which reloads the page and loses the file", () => {
    for (const { slugs } of Object.values(TOOLS_FOR_KIND)) {
      for (const slug of slugs) {
        expect(toolBySlug(slug), slug).toBeDefined();
        expect(isAdFreePath(`/tools/${slug}`), slug).toBe(false);
      }
    }
  });
});
