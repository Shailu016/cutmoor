/** An .ico file holding PNG pictures, which every current browser and Windows reads. */
export function makeIco(images: { size: number; png: Uint8Array }[]): Uint8Array {
  const header = 6 + images.length * 16;
  const out = new Uint8Array(header + images.reduce((sum, item) => sum + item.png.length, 0));
  const view = new DataView(out.buffer);
  view.setUint16(2, 1, true);
  view.setUint16(4, images.length, true);
  let offset = header;
  images.forEach((item, index) => {
    const at = 6 + index * 16;
    // 0 stands for 256.
    out[at] = item.size >= 256 ? 0 : item.size;
    out[at + 1] = out[at];
    view.setUint16(at + 4, 1, true);
    view.setUint16(at + 6, 32, true);
    view.setUint32(at + 8, item.png.length, true);
    view.setUint32(at + 12, offset, true);
    out.set(item.png, offset);
    offset += item.png.length;
  });
  return out;
}
