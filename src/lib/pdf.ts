/** A small PDF writer: one JPEG picture on each page. Enough for pictures, with no library. */

export interface PdfPage {
  jpeg: Uint8Array;
  /** The picture's own size in pixels. */
  pixels: { width: number; height: number };
  /** Page size and where the picture sits, in points (72 to an inch), measured from the lower left. */
  page: { width: number; height: number };
  place: { x: number; y: number; width: number; height: number };
}

const n = (value: number) => String(Math.round(value * 100) / 100);

export function makePdf(pages: PdfPage[]): Blob {
  const encoder = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (data: string | Uint8Array) => {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (id: number, dictionary: string, stream?: Uint8Array) => {
    offsets[id] = length;
    push(`${id} 0 obj\n${dictionary}\n`);
    if (stream) {
      push("stream\n");
      push(stream);
      push("\nendstream\n");
    }
    push("endobj\n");
  };
  // Binary comment: tells readers the file is not plain text.
  push(new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52, 10, 37, 226, 227, 207, 211, 10]));
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`);
  pages.forEach((item, i) => {
    const page = 3 + i * 3;
    const image = page + 1;
    const content = page + 2;
    object(page, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(item.page.width)} ${n(item.page.height)}] /Resources << /XObject << /P ${image} 0 R >> >> /Contents ${content} 0 R >>`);
    object(image, `<< /Type /XObject /Subtype /Image /Width ${item.pixels.width} /Height ${item.pixels.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${item.jpeg.length} >>`, item.jpeg);
    const draw = encoder.encode(`q ${n(item.place.width)} 0 0 ${n(item.place.height)} ${n(item.place.x)} ${n(item.place.y)} cm /P Do Q`);
    object(content, `<< /Length ${draw.length} >>`, draw);
  });
  const count = 3 + pages.length * 3;
  const table = length;
  push(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let id = 1; id < count; id += 1) push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}
