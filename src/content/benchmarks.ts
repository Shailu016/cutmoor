import { CARD_ART, type CardArtEntry } from "../lib/card-art.generated";

export interface BenchmarkRow {
  slug: string;
  title: string;
  setting: string;
  art: CardArtEntry;
}

/**
 * Recorded outputs from the repository's real tool-page capture run. The source scenes are generated, not camera
 * footage. No timing or perceptual-quality score was stored by that run, so this page does not invent one.
 * CARD_ART has no GIF-to-MP4 comparison, so no GIF benchmark row is published.
 */
export const BENCHMARK_ROWS: BenchmarkRow[] = [
  {
    slug: "compress",
    title: "Compress video",
    setting: "1 MB target on a 6-second 1280×720 H.264 sample; recorded output finished above target",
    art: CARD_ART.compress,
  },
  {
    slug: "resize",
    title: "Resize video",
    setting: "9:16 crop-to-fill on a 6-second 1280×720 sample",
    art: CARD_ART.resize,
  },
  {
    slug: "trim",
    title: "Trim video",
    setting: "Keep 00:02–00:06 from a 6-second 1280×720 sample",
    art: CARD_ART.trim,
  },
  {
    slug: "compress-image",
    title: "Compress image",
    setting: "200 KB target on a generated 1920×1080 PNG",
    art: CARD_ART["compress-image"],
  },
  {
    slug: "convert-image",
    title: "Convert image",
    setting: "Generated 1920×1080 PNG converted to WebP",
    art: CARD_ART["convert-image"],
  },
];

export function reductionPercent(art: CardArtEntry): number {
  return art.beforeBytes > 0 ? Math.round((1 - art.afterBytes / art.beforeBytes) * 100) : 0;
}
