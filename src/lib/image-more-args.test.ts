import { describe, expect, it } from "vitest";
import { adjustPixels, canvasScale, colourCodes, coverCrop, gridLayout, mainColours, postingOrder, rowLayout, setJpegDpi, wrapLines } from "./image-more-args";
import { makeIco } from "./ico";
import { makePdf } from "./pdf";

const text = (blob: Blob) =>
  new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsText(blob, "latin1");
  });

describe("later picture tools", () => {
  it("keeps a canvas within the paintable area", () => {
    expect(canvasScale(100, 100)).toBe(1);
    expect(100000 * canvasScale(100000, 10)).toBeLessThanOrEqual(16000);
    expect(canvasScale(8000, 8000)).toBeCloseTo(0.5);
  });

  it("lines pictures up at one height", () => {
    const { size, places } = rowLayout([{ width: 200, height: 100 }, { width: 100, height: 200 }], "side", 10);
    expect(size).toEqual({ width: 260, height: 100 });
    expect(places[1]).toEqual({ x: 210, y: 0, w: 50, h: 100 });
  });

  it("stretches a short last row of a grid", () => {
    const { places } = gridLayout(3, 2, 200, 1, 0);
    expect(places[2].w).toBe(200);
  });

  it("crops to fill a frame", () => {
    expect(coverCrop({ width: 200, height: 100 }, { w: 1, h: 1 })).toEqual({ x: 50, y: 0, w: 100, h: 100 });
  });

  it("wraps words and keeps line breaks", () => {
    expect(wrapLines("aa bb cc\ndd", 5, (line) => line.length)).toEqual(["aa bb", "cc", "dd"]);
  });

  it("turns pixels grey for black and white", () => {
    const data = new Uint8ClampedArray([200, 50, 50, 255]);
    adjustPixels(data, { brightness: 0, contrast: 100, saturation: 100, look: "mono" });
    expect(data[0]).toBe(data[1]);
    expect(data[1]).toBe(data[2]);
    expect(data[3]).toBe(255);
  });

  it("orders grid tiles from the bottom right", () => {
    const tiles = postingOrder({ x: 0, y: 0, w: 300, h: 200 }, 3, 2);
    expect(tiles[0]).toEqual({ x: 200, y: 100, w: 100, h: 100 });
    expect(tiles[5]).toEqual({ x: 0, y: 0, w: 100, h: 100 });
  });

  it("writes the print density into a JPEG header", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
    expect([...setJpegDpi(jpeg, 300).slice(13, 18)]).toEqual([1, 1, 44, 1, 44]);
  });

  it("names colours three ways", () => {
    expect(colourCodes(255, 0, 0)).toEqual({ hex: "#ff0000", rgb: "rgb(255, 0, 0)", hsl: "hsl(0, 100%, 50%)" });
    expect(mainColours(new Uint8ClampedArray([0, 0, 255, 255, 0, 0, 255, 255, 255, 0, 0, 255]), 1)).toEqual([[0, 0, 255]]);
  });

  it("writes an icon directory for each size", () => {
    const ico = makeIco([{ size: 16, png: new Uint8Array([1, 2]) }, { size: 256, png: new Uint8Array([3]) }]);
    expect([ico[2], ico[4], ico[6], ico[22]]).toEqual([1, 2, 16, 0]);
    expect(ico.length).toBe(6 + 32 + 3);
  });

  it("writes a PDF whose table points at its objects", async () => {
    const pdf = await text(makePdf([{ jpeg: new Uint8Array([1, 2, 3]), pixels: { width: 1, height: 1 }, page: { width: 10, height: 10 }, place: { x: 0, y: 0, width: 10, height: 10 } }]));
    const table = Number(pdf.match(/startxref\n(\d+)/)![1]);
    expect(pdf.slice(table, table + 4)).toBe("xref");
    const first = Number(pdf.slice(table).split("\n")[3].slice(0, 10));
    expect(pdf.slice(first, first + 7)).toBe("1 0 obj");
  });
});
