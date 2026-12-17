import { describe, expect, it } from "vitest";
import {
  getImageConversionPreset,
  imageConversionHref,
  imageConversionSearchHref,
  parseImageConversionPreset,
  POPULAR_IMAGE_CONVERSIONS,
} from "./image-conversions";

describe("shared image conversion presets", () => {
  it("builds every popular link from the validated whitelist", () => {
    expect(POPULAR_IMAGE_CONVERSIONS.map((conversion) => conversion.href)).toEqual([
      "/tools/convert-image/?from=webp&to=jpg",
      "/tools/convert-image/?from=png&to=jpg",
      "/tools/convert-image/?from=jpg&to=png",
      "/tools/convert-image/?from=svg&to=png",
      "/tools/avif-to-jpg/",
    ]);
    for (const conversion of POPULAR_IMAGE_CONVERSIONS) {
      if (!conversion.href.includes("?")) continue;
      const search = conversion.href.slice(conversion.href.indexOf("?"));
      expect(parseImageConversionPreset(search)).not.toBeNull();
    }
  });

  it("normalizes aliases and case for canonical hrefs", () => {
    const preset = getImageConversionPreset(" JPEG ", " JPG ");
    expect(preset).toMatchObject({ from: "jpg", to: "jpg", source: "jpeg", output: "jpeg" });
    expect(preset && imageConversionHref(preset)).toBe("/tools/convert-image/?from=jpg&to=jpg");
  });

  it("extracts the first valid conversion from natural-language search", () => {
    expect(imageConversionSearchHref("How do I turn a JPEG into a PNG?")).toBe(
      "/tools/convert-image/?from=jpg&to=png",
    );
    expect(imageConversionSearchHref("webp->jpg")).toBe("/tools/convert-image/?from=webp&to=jpg");
    expect(imageConversionSearchHref("png 2 jpg")).toBe("/tools/convert-image/?from=png&to=jpg");
    expect(imageConversionSearchHref("convert image")).toBeNull();
    expect(imageConversionSearchHref("pdf to png")).toBeNull();
  });

  it("rejects unsupported outputs and inherited object keys", () => {
    expect(getImageConversionPreset("png", "avif")).toBeNull();
    for (const key of ["__proto__", "constructor", "toString", "valueOf"]) {
      expect(getImageConversionPreset(key, "png")).toBeNull();
      expect(getImageConversionPreset("png", key)).toBeNull();
    }
  });
});
