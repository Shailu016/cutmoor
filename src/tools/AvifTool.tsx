import { ConvertImageTool } from "./ConvertImageTool";

const AVIF_TO_JPG = { from: "avif", to: "jpg" };

/** The AVIF landing page reuses the conversion engine, starting on JPG. PNG and WebP stay one click away. */
export function AvifTool() {
  return <ConvertImageTool fixed={AVIF_TO_JPG} />;
}
