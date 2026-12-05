import { describe, expect, it } from "vitest";
import { crc32, makeZip } from "./zip";

const bytes = (text: string) => new TextEncoder().encode(text);
const read = (blob: Blob) =>
  new Promise<Uint8Array>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.readAsArrayBuffer(blob);
  });

describe("makeZip", () => {
  it("computes the standard CRC-32 check value", () => {
    expect(crc32(bytes("123456789"))).toBe(0xcbf43926);
  });

  it("writes every file and an end record that counts them", async () => {
    const zip = await read(makeZip([{ name: "a.txt", data: bytes("one") }, { name: "b.txt", data: bytes("two!") }]));
    const view = new DataView(zip.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    const end = zip.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(2);
    expect(view.getUint32(view.getUint32(end + 16, true), true)).toBe(0x02014b50);
    expect(new TextDecoder().decode(zip)).toContain("two!");
  });
});
