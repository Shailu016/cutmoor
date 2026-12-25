import { describe, expect, it } from "vitest";
import { recorderType } from "./Recorders";

describe("recorderType", () => {
  const firefox = (type: string) => /^(video|audio)\/webm(;codecs=(vp8,opus|vp8|opus))?$/.test(type);
  const chrome = () => true;

  it("names a sound codec only when there is sound, or Firefox never finishes", () => {
    expect(recorderType("video", false, firefox)).toBe("video/webm;codecs=vp8");
    expect(recorderType("video", true, firefox)).toBe("video/webm;codecs=vp8,opus");
    expect(recorderType("video", false, chrome)).toBe("video/mp4;codecs=avc1.42E01E");
    expect(recorderType("video", true, chrome)).toBe("video/mp4;codecs=avc1.42E01E,mp4a.40.2");
    expect(recorderType("audio", true, firefox)).toBe("audio/webm;codecs=opus");
  });

  it("leaves the choice to the browser when it knows none of them", () => {
    expect(recorderType("video", true, () => false)).toBeUndefined();
  });
});
