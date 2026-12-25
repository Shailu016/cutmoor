import { describe, expect, it } from "vitest";

/** The later tools read a visitor's own files, so their code may not contain any way of sending data out. */
const sources = import.meta.glob<string>(["../tools/{kit,more,audio}/*.{ts,tsx}", "./*-more-args.ts", "./zip.ts", "./pdf.ts", "./ico.ts", "./form-photo.ts", "./recording-fix.ts", "./codec-test.ts"], {
  query: "?raw",
  import: "default",
  eager: true,
});

describe("the later tools never send a file out", () => {
  it("found the sources", () => {
    expect(Object.keys(sources).length).toBeGreaterThan(20);
  });

  it.each(Object.entries(sources).filter(([path]) => !path.includes(".test.")))("%s has no network call", (_path, source) => {
    expect(source).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|new WebSocket|new EventSource|RTCPeerConnection/);
  });
});
