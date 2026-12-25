import { getGuideBody } from "../content/guide-content";
import { toolFaqs } from "../content/tool-content";
import { GUIDES } from "../content/guides";
import { GUIDE_SOURCES } from "../content/guide-sources";
import { SITE_PAGES } from "../content/site-pages";
import type { GuideBody, GuideMeta } from "../content/types";
import { splitLinks } from "./rich-text";
import { slugify } from "./slug";
import { TOOL_CATEGORIES, TOOLS, toolsInCategory, type ToolDef } from "./tools";
import { isMinorTool } from "./tool-tiers";

export const SITE = {
  name: "Cutmoor",
  legalName: "Cutmoor",
  url: String(import.meta.env.VITE_SITE_URL || "http://localhost:4173").replace(/\/$/, ""),
  tagline: "Cut more. Upload less.",
  description:
    "Compress, trim, merge, convert, and caption video — or compress, crop, convert, and clean up your photos. Everything runs in your browser. No upload, no account, no watermark.",
  email: "hello@cutmoor.com",
  locale: "en_US",
  language: "en",
  themeColor: "#0b0f17",
  ogImage: "/og-image-2.png",
  ogImageAlt: "Cutmoor — edit video and photos in your browser, never upload a thing",
  /** Cutmoor's own listings on other sites, so search engines can tell they describe the same thing. */
  profiles: ["https://viberank.dev/apps/Cutmoor", "https://www.saashub.com/cutmoor"],
};

export type PageType = "website" | "article";

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  type?: PageType;
  noindex?: boolean;
  nofollow?: boolean;
  published?: string;
  modified?: string;
  image?: string;
}

const home: PageMeta = {
  title: "Cutmoor — compress video and images in your browser",
  description:
    "Free browser tools to compress video, crop to 9:16, trim, convert, resize photos and turn HEIC into JPG. No upload, no sign-up — files stay on your device.",
  path: "/",
};

const toolsIndex: PageMeta = {
  title: "Free video and image tools — no upload | Cutmoor",
  description:
    "Every Cutmoor tool runs in your browser: compress or trim video, crop to 9:16, extract audio, resize images and convert HEIC to JPG. Free, with no upload.",
  path: "/tools",
};

const guidesIndex: PageMeta = {
  title: "Video and image guides: sizes and settings | Cutmoor",
  description:
    "Practical guides for video and images: compress for WhatsApp and Discord, crop to 9:16, pick the right image size, convert HEIC, and choose PNG, JPG or WebP.",
  path: "/guides",
};

const benchmarks: PageMeta = {
  title: "Benchmarks and test methodology | Cutmoor",
  description:
    "Recorded Cutmoor sample outputs, format verification, privacy checks, test setup, and the limits of the evidence.",
  path: "/benchmarks",
  modified: "2026-12-14",
};

const changelog: PageMeta = {
  title: "Changelog — tools, fixes, and editorial updates | Cutmoor",
  description:
    "User-facing changes to Cutmoor tools, supported formats, limits, privacy behavior, and editorial guidance.",
  path: "/changelog",
  modified: "2026-12-25",
};

const notFound: PageMeta = {
  title: "Page not found — Cutmoor",
  description: "That page does not exist. Browse the video and image tools or the Cutmoor guides instead.",
  path: "/404",
  noindex: true,
  nofollow: true,
};

/** Tool pages written or rewritten after 14 December 2026, the day the guides on all the main tool pages were last redone. */
const TOOL_CHANGED: Record<string, string> = {
  "avif-to-jpg": "2026-12-17",
  "photo-signature-resizer": "2026-12-25",
  "fix-webm": "2026-12-25",
  "codec-test": "2026-12-25",
  "compress-image": "2026-12-25",
  captions: "2026-12-25",
  "gif-maker": "2026-12-25",
  "slideshow-maker": "2026-12-25",
  "audio-cutter": "2026-12-25",
  "add-audio-to-video": "2026-12-25",
  convert: "2026-12-25",
  "compress-gif": "2026-12-25",
};

// Read on use: the later tools get their title and description when their page text loads.
const toolPages: PageMeta[] = TOOLS.map((tool) => ({
  get title() {
    return tool.title || tool.name;
  },
  get description() {
    return tool.description || tool.short;
  },
  path: `/tools/${tool.slug}`,
  noindex: isMinorTool(tool.slug) || undefined,
  modified: isMinorTool(tool.slug) ? undefined : (TOOL_CHANGED[tool.slug] ?? "2026-12-14"),
}));

const MAIN_TOOLS = TOOLS.filter((tool) => !isMinorTool(tool.slug));

/** Search results cut titles at roughly 60 characters, so long guide titles get a shorter form. */
const GUIDE_SEO_TITLES: Record<string, string> = {
  "trim-video-online": "How to trim a video online with accurate cuts",
  "social-media-image-sizes": "Social media image sizes for 2026: every platform",
  "heic-to-jpg-guide": "HEIC to JPG: why iPhone photos need converting",
  "convert-video-to-gif": "Convert video to GIF: small files that still look good",
  "extract-frame-from-video": "Save a frame from a video as a high-quality image",
  "remove-location-data-from-photos": "Remove location and EXIF data from photos before sharing",
};

function guideSeoTitle(guide: { slug: string; title: string }): string {
  const base = GUIDE_SEO_TITLES[guide.slug] ?? guide.title;
  const branded = `${base} — ${SITE.name}`;
  return branded.length <= 60 ? branded : base;
}

const guidePages: PageMeta[] = GUIDES.map((guide) => ({
  title: guideSeoTitle(guide),
  description: guide.description,
  path: `/guides/${guide.slug}`,
  type: "article",
  published: guide.published,
  modified: guide.modified,
}));

const sitePages: PageMeta[] = SITE_PAGES.map((page) => ({
  title: page.title,
  description: page.description,
  path: `/${page.slug}`,
  modified: page.updated,
}));

export const PAGE_META: PageMeta[] = [home, toolsIndex, guidesIndex, benchmarks, changelog, ...toolPages, ...guidePages, ...sitePages, notFound];

/** Every real route that should have static HTML, including retained utility/noindex pages. The 404 is written separately. */
export const PRERENDER_PAGES: PageMeta[] = PAGE_META.filter((page) => page.path !== "/404");

export const INDEXABLE_PAGES: PageMeta[] = PRERENDER_PAGES.filter((page) => !page.noindex);

export function robotsDirective(meta: PageMeta): string {
  if (meta.noindex) return meta.nofollow ? "noindex, nofollow" : "noindex, follow";
  return "index, follow, max-image-preview:large";
}

export function normalizePath(pathname: string): string {
  const clean = (pathname || "/").split("?")[0].split("#")[0];
  if (clean === "/") return "/";
  return clean.replace(/\/+$/, "") || "/";
}

export function metaForPath(pathname: string): PageMeta {
  const path = normalizePath(pathname);
  return PAGE_META.find((page) => page.path === path) ?? { ...notFound, path };
}

export function canonicalFor(pathname: string): string {
  const path = normalizePath(pathname);
  return path === "/" ? `${SITE.url}/` : `${SITE.url}${path}/`;
}

export function absoluteUrl(pathname: string): string {
  return pathname.startsWith("http") ? pathname : `${SITE.url}${pathname.startsWith("/") ? "" : "/"}${pathname}`;
}

export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    url: `${SITE.url}/`,
    email: SITE.email,
    slogan: SITE.tagline,
    description: SITE.description,
    logo: { "@type": "ImageObject", url: absoluteUrl("/icon-512.png"), width: 512, height: 512 },
    sameAs: SITE.profiles,
  };
}

export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    url: `${SITE.url}/`,
    name: SITE.name,
    description: SITE.description,
    publisher: { "@id": `${SITE.url}/#organization` },
    inLanguage: "en",
    // The tools page reads ?q= and filters the list, so this is a real search, not a placeholder.
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/tools/?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function softwareJsonLd() {
  return {
    "@type": "WebApplication",
    "@id": `${SITE.url}/#app`,
    name: SITE.name,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any modern browser",
    url: `${SITE.url}/tools/`,
    description: SITE.description,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Free tools supported by advertising." },
    // One line per real tool, so the list can never drift from what the site offers.
    featureList: [...TOOLS.map((tool) => `${tool.name}: ${tool.short}`), "Local browser processing with no upload, no account, and no watermark"],
    isAccessibleForFree: true,
    inLanguage: "en",
    publisher: { "@id": `${SITE.url}/#organization` },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalFor(item.path),
    })),
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function articleJsonLd(guide: {
  slug: string;
  title: string;
  description: string;
  published: string;
  modified: string;
  readingMinutes: number;
}) {
  return {
    "@type": "Article",
    "@id": `${canonicalFor(`/guides/${guide.slug}`)}#article`,
    headline: guide.title,
    description: guide.description,
    datePublished: guide.published,
    dateModified: guide.modified,
    timeRequired: `PT${guide.readingMinutes}M`,
    mainEntityOfPage: canonicalFor(`/guides/${guide.slug}`),
    image: [absoluteUrl(SITE.ogImage)],
    author: { "@type": "Organization", name: "Cutmoor Team", url: `${SITE.url}/editorial/` },
    publisher: { "@id": `${SITE.url}/#organization` },
    isAccessibleForFree: true,
    ...(GUIDE_SOURCES[guide.slug]?.length
      ? {
          citation: GUIDE_SOURCES[guide.slug].map((source) => ({
            "@type": "CreativeWork",
            name: source.title,
            url: source.url,
            publisher: { "@type": "Organization", name: source.publisher },
          })),
        }
      : {}),
  };
}

/** The files a guide gives away, as a data set, so that Google Dataset Search can list them. */
function datasetJsonLd(guide: GuideMeta, body: GuideBody): Record<string, unknown> | undefined {
  const url = canonicalFor(`/guides/${guide.slug}`);
  const files = body.sections
    .flatMap((section) => section.table?.rows ?? [])
    .flatMap(([file, inside]) => {
      const [link] = splitLinks(file);
      if (typeof link !== "object" || !link.href.startsWith("/samples/")) return [];
      return [{ "@type": "DataDownload", name: link.label, description: inside, contentUrl: absoluteUrl(link.href), encodingFormat: link.label.split(".").pop()!.toUpperCase() }];
    });
  if (!files.length) return undefined;
  return {
    "@type": "Dataset",
    "@id": `${url}#files`,
    name: guide.title,
    description: guide.description,
    url,
    // The section that says what people may do with the files.
    license: `${url}#${slugify(body.sections[0].heading)}`,
    isAccessibleForFree: true,
    creator: { "@id": `${SITE.url}/#organization` },
    datePublished: guide.published,
    dateModified: guide.modified,
    distribution: files,
  };
}

/** What a tool needs from the browser, by the engine it really runs on. */
export function browserRequirements(tool: Pick<ToolDef, "slug" | "kind" | "pages">): string {
  if (tool.pages === "record") return "Requires JavaScript, the MediaRecorder API, and your permission to use the screen, camera, or microphone.";
  if (["captions", "fix-webm", "codec-test"].includes(tool.slug)) return "Requires JavaScript.";
  if (tool.kind === "image") return "Requires JavaScript and the Canvas API.";
  if (["compress", "reverse-video", "auto-captions"].includes(tool.slug)) return "Requires JavaScript and WebAssembly. Uses WebCodecs, where the browser has it, to work faster.";
  return "Requires JavaScript and WebAssembly.";
}

export function jsonLdForPath(pathname: string): Record<string, unknown> {
  const path = normalizePath(pathname);
  const graph: Record<string, unknown>[] = [organizationJsonLd(), websiteJsonLd()];

  if (path === "/" || path === "/tools") {
    graph.push(softwareJsonLd());
  }

  if (path === "/") {
    graph.push(faqJsonLd(HOME_FAQS));
  }

  if (path === "/tools") {
    graph.push({
      "@type": "CollectionPage",
      name: toolsIndex.title,
      description: toolsIndex.description,
      isPartOf: { "@id": `${SITE.url}/#website` },
      hasPart: MAIN_TOOLS.map((tool) => ({
        "@type": "WebApplication",
        "@id": `${canonicalFor(`/tools/${tool.slug}`)}#app`,
        name: tool.name,
        url: canonicalFor(`/tools/${tool.slug}`),
        description: tool.description || tool.short,
      })),
      mainEntity: {
        "@type": "ItemList",
        name: "Cutmoor tools by job",
        numberOfItems: MAIN_TOOLS.length,
        itemListElement: TOOL_CATEGORIES.flatMap((category) => toolsInCategory(category)).filter((tool) => !isMinorTool(tool.slug)).map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.name,
          url: canonicalFor(`/tools/${tool.slug}`),
        })),
      },
    });
  }

  if (path.startsWith("/tools/")) {
    const tool = TOOLS.find((item) => `/tools/${item.slug}` === path);
    if (tool) {
      graph.push({
        "@type": "WebApplication",
        "@id": `${canonicalFor(path)}#app`,
        name: `${tool.name} — ${SITE.name}`,
        url: canonicalFor(path),
        description: tool.description,
        alternateName: tool.name,
        applicationCategory: "MultimediaApplication",
        applicationSubCategory: tool.slug === "codec-test" ? "Browser test" : tool.kind === "video" ? "Video editing tool" : tool.kind === "audio" ? "Audio editing tool" : "Image editing tool",
        operatingSystem: "Any modern browser",
        browserRequirements: browserRequirements(tool),
        isAccessibleForFree: true,
        inLanguage: "en",
        keywords: tool.keywords.join(", "),
        // What the tool does, in the page's own words: the steps a visitor takes.
        featureList: tool.steps.map((step) => step.text),
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
        image: absoluteUrl(SITE.ogImage),
        publisher: { "@id": `${SITE.url}/#organization` },
        isPartOf: { "@id": `${SITE.url}/#app` },
      });
      graph.push({
        "@type": "WebPage",
        "@id": `${canonicalFor(path)}#webpage`,
        url: canonicalFor(path),
        name: tool.title,
        description: tool.description,
        inLanguage: "en",
        dateModified: metaForPath(path).modified,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${canonicalFor(path)}#app` },
        mainEntity: { "@id": `${canonicalFor(path)}#app` },
        // Where the short, quotable answer to "what does this do" is on the page.
        speakable: { "@type": "SpeakableSpecification", cssSelector: [".tool-hero h1", ".tool-hero p"] },
        relatedLink: tool.related.map((slug) => canonicalFor(`/tools/${slug}`)),
      });
      graph.push({
        "@type": "HowTo",
        "@id": `${canonicalFor(path)}#howto`,
        name: `How to use ${tool.name} with Cutmoor`,
        description: tool.intro,
        inLanguage: "en",
        tool: { "@type": "HowToTool", name: "A web browser" },
        step: tool.steps.map((step, index) => ({
          "@type": "HowToStep",
          position: index + 1,
          name: step.name,
          text: step.text,
          url: `${canonicalFor(path)}#step-${index + 1}`,
        })),
      });
      graph.push(faqJsonLd(toolFaqs(tool.slug, tool.faqs)));
      graph.push(
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools" },
          { name: tool.name, path: `/tools/${tool.slug}` },
        ]),
      );
    }
  }

  if (path === "/guides") {
    graph.push({
      "@type": "CollectionPage",
      name: guidesIndex.title,
      description: guidesIndex.description,
      hasPart: GUIDES.map((guide) => ({
        "@type": "Article",
        headline: guide.title,
        url: canonicalFor(`/guides/${guide.slug}`),
        description: guide.description,
        datePublished: guide.published,
      })),
    });
  }

  if (path.startsWith("/guides/")) {
    const guide = GUIDES.find((item) => `/guides/${item.slug}` === path);
    if (guide) {
      graph.push({
        ...articleJsonLd(guide),
        inLanguage: "en",
        articleSection: guide.category,
        isPartOf: { "@id": `${SITE.url}/#website` },
        // The tools the article walks through, as the same entities their own pages declare.
        mentions: guide.tools
          .filter((slug) => TOOLS.some((tool) => tool.slug === slug))
          .map((slug) => ({ "@type": "WebApplication", "@id": `${canonicalFor(`/tools/${slug}`)}#app`, url: canonicalFor(`/tools/${slug}`) })),
      });
      graph.push(
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
          { name: guide.title, path: `/guides/${guide.slug}` },
        ]),
      );
      const body = getGuideBody(guide.slug);
      const files = body && datasetJsonLd(guide, body);
      if (files) graph.push(files);
      if (body?.faqs.length) graph.push(faqJsonLd(body.faqs));
    }
  }

  if (path !== "/" && !path.startsWith("/tools") && !path.startsWith("/guides")) {
    const meta = metaForPath(path);
    const sitePage = SITE_PAGES.find((page) => `/${page.slug}` === path);
    const label = path === "/benchmarks" ? "Benchmarks" : path === "/changelog" ? "Changelog" : sitePage?.eyebrow ?? meta.title.replace(/ —.*$/, "");
    graph.push({
      "@type": "WebPage",
      name: meta.noindex ? meta.title : label,
      description: meta.description,
      url: canonicalFor(path),
      isPartOf: { "@id": `${SITE.url}/#website` },
      dateModified: meta.modified,
    });
    if (!meta.noindex) {
      graph.push(
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: label, path },
        ]),
      );
    }
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export const HOME_FAQS = [
  {
    question: "Does Cutmoor upload my video or image?",
    answer:
      "No. Video compression uses the browser's native encoder when possible, with WebAssembly as a fallback; images use the canvas API or a local decoder. Files are read from your device, processed there, and saved back to your device. There is no Cutmoor server that receives them.",
  },
  {
    question: "Is Cutmoor really free?",
    answer:
      "Yes. Every video and image tool is free to use, with no account, watermark, or subscription quota. Browser and device limits still apply. The site is supported by advertising.",
  },
  {
    question: "Which formats can I use?",
    answer:
      "Video inputs include MP4, MOV, WebM, MKV, and AVI. Image inputs include JPG, PNG, WebP, AVIF, GIF, BMP, HEIC, and HEIF. Exports include MP4, WebM, GIF, MP3, WAV, M4A, JPG, PNG, and WebP, depending on the tool and your browser.",
  },
  {
    question: "Does Cutmoor work offline?",
    answer:
      "Not as a promise. The page must load first, and routes that use FFmpeg or a speech model need those program files. Native WebCodecs routes may avoid the FFmpeg download. Cutmoor has no offline mode, so expect to need a connection to open the site even if the browser cached some files.",
  },
  {
    question: "Why does processing speed vary?",
    answer:
      "Everything runs on your own device. Compress video uses your browser's own video encoder, which can use your device's video hardware. The other video tools use a single-threaded WebAssembly encoder. Either way the time depends on the length and resolution of the video, the settings you choose, and how fast your device is. After every job the result card shows the processing time that job actually took.",
  },
  {
    question: "Does compression reduce quality?",
    answer:
      "Video compression re-encodes the file, which is lossy, so some detail is always lost. A smaller target size loses more. The before and after previews and the real file sizes on the result card let you judge the trade-off. PNG output is lossless.",
  },
  {
    question: "Does Cutmoor work on a phone?",
    answer:
      "Yes, in a current mobile browser, with limits. A phone has less memory than a computer, so long or high-resolution videos are more likely to fail. Photos and clips under a minute are the safest jobs to do there.",
  },
  {
    question: "Can Cutmoor download a video from YouTube or Instagram?",
    answer:
      "No. Cutmoor only works with files you already have. It does not fetch URLs or download content from streaming platforms, and it cannot bypass a platform player.",
  },
  {
    question: "How big can a file be?",
    answer:
      "Browser memory is the real limit. Our large-file checks include a sparse 2.9 GiB MP4 fixture for storage and offset handling, not a real-world 2.9 GB encode. A smaller 104 MB 1080p clip was measured on a desktop. None of these is a guarantee for another codec or device. Phones and older laptops are more likely to run out. Image output is capped at 16.7 megapixels for canvas safety. Read the benchmarks and methodology for the tested setup and limitations.",
  },
  {
    question: "Do I need to install anything?",
    answer:
      "No. Cutmoor runs in a modern browser on desktop, tablet, and phone. The first video job downloads the encoder once and the browser caches it. iPhone HEIC files may download a separate 3 MB local decoder on Chrome, Edge, and Firefox; Safari uses the system decoder.",
  },
  {
    question: "Why can't I export WebP in Safari?",
    answer:
      "Safari can display WebP but cannot encode it from a canvas, and it silently returns a PNG instead. Cutmoor tests the encoder at runtime and disables WebP export when it is unavailable, so a file with a .webp extension is never actually a PNG. JPG and PNG remain available.",
  },
];
