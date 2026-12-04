import { describe, expect, it } from "vitest";
import { GUIDE_SOURCES } from "./guide-sources";
import { GUIDES } from "./guides";

const PLATFORM_GUIDES = [
  "compress-video-for-whatsapp",
  "compress-video-for-discord",
  "compress-video-for-instagram-reels",
  "best-video-size-for-reels-shorts-tiktok",
  "social-media-image-sizes",
  "crop-video-to-9-16",
  "make-a-ringtone-from-a-song",
  "compress-audio-for-email",
];

const OFFICIAL_HOSTS: Record<string, readonly string[]> = {
  "WhatsApp Help Center": ["faq.whatsapp.com"],
  "Discord Support": ["support.discord.com"],
  "Apple Support": ["support.apple.com"],
  "Android Help": ["support.google.com"],
  "Gmail Help": ["support.google.com"],
  "Instagram Help Center": ["help.instagram.com"],
  "TikTok Support": ["support.tiktok.com"],
  TikTok: ["www.tiktok.com", "tiktok.com"],
};

describe("guide sources", () => {
  it.each(PLATFORM_GUIDES)("pins official sources for %s", (slug) => {
    expect(GUIDES.some((guide) => guide.slug === slug)).toBe(true);
    const sources = GUIDE_SOURCES[slug];
    expect(sources?.length, slug).toBeGreaterThan(0);
    const guide = GUIDES.find((item) => item.slug === slug)!;
    for (const source of sources) {
      expect(source.publisher.length).toBeGreaterThan(2);
      expect(source.title.length).toBeGreaterThan(5);
      const url = new URL(source.url);
      expect(url.protocol).toBe("https:");
      expect(OFFICIAL_HOSTS[source.publisher], `${slug}: ${source.publisher}`).toContain(url.host);
      expect(source.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(source.checked <= guide.modified, `${slug}: source checked after guide modified`).toBe(true);
    }
  });

  it("does not attach platform citations to unrelated guides", () => {
    for (const slug of Object.keys(GUIDE_SOURCES)) expect(PLATFORM_GUIDES).toContain(slug);
  });
});
