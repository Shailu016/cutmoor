import { describe, expect, it } from "vitest";
import { crossesAdFreeBoundary, isAdFreePath, RECORDER_PATHS } from "./ad-free";
// @ts-expect-error the helper is a plain script
import { headersFor, parseCsp, parseHeadersFile } from "../../scripts/verify/captions-lib.mjs";
import headersText from "../../public/_headers?raw";

const rules = parseHeadersFile(headersText);

describe("recorder pages", () => {
  it.each(RECORDER_PATHS.flatMap((path) => [path, `${path}/`]))("%s allows camera and microphone and no other host", (path) => {
    const headers = headersFor(path, rules);
    expect(headers["permissions-policy"]).toBe("camera=(self), microphone=(self), geolocation=()");
    const policy = parseCsp(headers["content-security-policy"]) as Record<string, string[]>;
    expect(Object.values(policy).flat().filter((source) => /^https?:/.test(source))).toEqual([]);
    expect(policy["connect-src"]).toEqual(["'self'", "blob:", "data:"]);
    expect(isAdFreePath(path)).toBe(true);
  });

  it("keeps camera and microphone off everywhere else", () => {
    expect(headersFor("/tools/compress/", rules)["permissions-policy"]).toBe("camera=(), microphone=(), geolocation=()");
  });

  it("reloads between pages served with different headers", () => {
    expect(crossesAdFreeBoundary("/tools/auto-captions/", "/tools/voice-recorder/")).toBe(true);
    expect(crossesAdFreeBoundary("/tools/screen-recorder/", "/tools/voice-recorder/")).toBe(false);
    expect(crossesAdFreeBoundary("/tools/", "/tools/voice-recorder/")).toBe(true);
  });
});
