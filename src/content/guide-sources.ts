export interface GuideSource {
  publisher: string;
  title: string;
  url: string;
  checked: string;
}

const CHECKED = "2026-11-30";

/** Official sources for time-sensitive platform claims. General technique guides do not need platform citations. */
export const GUIDE_SOURCES: Record<string, GuideSource[]> = {
  "compress-video-for-whatsapp": [
    {
      publisher: "WhatsApp Help Center",
      title: "How to send media, contacts, or location",
      url: "https://faq.whatsapp.com/453914586839706",
      checked: CHECKED,
    },
    {
      publisher: "WhatsApp Help Center",
      title: "Can’t send longer videos",
      url: "https://faq.whatsapp.com/823886715479103",
      checked: CHECKED,
    },
  ],
  "compress-video-for-discord": [
    {
      publisher: "Discord Support",
      title: "File Attachments FAQ",
      url: "https://support.discord.com/hc/en-us/articles/25444343291031-File-Attachments-FAQ",
      checked: CHECKED,
    },
  ],
  "compress-video-for-instagram-reels": [
    {
      publisher: "Instagram Help Center",
      title: "Reel size & aspect ratios on Instagram",
      url: "https://help.instagram.com/1038071743007909",
      checked: CHECKED,
    },
    {
      publisher: "Instagram Help Center",
      title: "Record a reel on Instagram",
      url: "https://help.instagram.com/2720958398006062",
      checked: CHECKED,
    },
  ],
  "best-video-size-for-reels-shorts-tiktok": [
    {
      publisher: "Instagram Help Center",
      title: "Reel size & aspect ratios on Instagram",
      url: "https://help.instagram.com/1038071743007909",
      checked: CHECKED,
    },
    {
      publisher: "Instagram Help Center",
      title: "Record a reel on Instagram",
      url: "https://help.instagram.com/2720958398006062",
      checked: CHECKED,
    },
    {
      publisher: "TikTok Support",
      title: "Tools for creators — TikTok Studio upload requirements",
      url: "https://support.tiktok.com/en/using-tiktok/creating-videos/creator-tools-on-tiktok",
      checked: CHECKED,
    },
    {
      publisher: "TikTok Support",
      title: "Camera tools — video length",
      url: "https://support.tiktok.com/en/using-tiktok/creating-videos/camera-tools",
      checked: CHECKED,
    },
    {
      publisher: "TikTok",
      title: "TikTok Studio — larger uploads",
      url: "https://www.tiktok.com/tiktokstudio/promotions/ttstudio",
      checked: CHECKED,
    },
  ],
  "social-media-image-sizes": [
    {
      publisher: "Instagram Help Center",
      title: "Image resolution of photos you share on Instagram",
      url: "https://help.instagram.com/1631821640426723",
      checked: CHECKED,
    },
    {
      publisher: "Instagram Help Center",
      title: "Technical specifications for Facebook and Instagram Stories",
      url: "https://help.instagram.com/292794301336717",
      checked: CHECKED,
    },
  ],
  "crop-video-to-9-16": [
    {
      publisher: "Instagram Help Center",
      title: "Reel size & aspect ratios on Instagram",
      url: "https://help.instagram.com/1038071743007909",
      checked: CHECKED,
    },
    {
      publisher: "Instagram Help Center",
      title: "Technical specifications for Facebook and Instagram Stories",
      url: "https://help.instagram.com/292794301336717",
      checked: CHECKED,
    },
  ],
};
