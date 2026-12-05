import { lazy, Suspense, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Link } from "../components/Link";
import { ArrowRight, ChevronRight, Lock, ShieldCheck, Zap } from "lucide-react";
import { AdSlot } from "../components/AdSlot";
import { ContentFaqs, ContentSection } from "../components/ContentSection";
import { hasToolBody, toolFaqs, useToolArticle } from "../content/tool-content";
import { isAdFreePath } from "../lib/ad-free";
import { hasMoreTool, MoreTool } from "../tools/more/registry";
import { FormatCompat } from "../components/FormatCompat";
import { Seo } from "../components/Seo";
import { ToolIcon } from "../components/ToolIcon";
import { CompressTool } from "../tools/CompressTool";
import { ResizeTool } from "../tools/ResizeTool";
import { TrimTool } from "../tools/TrimTool";
import { ConvertTool } from "../tools/ConvertTool";
import { AudioTool } from "../tools/AudioTool";
import { FrameTool } from "../tools/FrameTool";
import { CaptionsTool } from "../tools/CaptionsTool";
import { CompressImageTool } from "../tools/CompressImageTool";
import { ResizeImageTool } from "../tools/ResizeImageTool";
import { ConvertImageTool } from "../tools/ConvertImageTool";
import { HeicTool } from "../tools/HeicTool";
import { guidesForTool } from "../content/guide-helpers";
import { GUIDES } from "../content/guides";
import { usePageText } from "../content/tool-pages";
import { toolBySlug, toolsInCategory, TOOL_CATEGORIES, TOOLS } from "../lib/tools";
import { NotFoundPage } from "./NotFoundPage";

const IMAGE_GUIDES: Record<string, { to: string; label: string }> = {
  "compress-image": {
    to: "/guides/compress-image-without-visible-quality-loss",
    label: "How to compress an image without visible quality loss",
  },
  "resize-image": {
    to: "/guides/social-media-image-sizes",
    label: "Social media image sizes, in one place",
  },
  "convert-image": {
    to: "/guides/png-vs-jpg-vs-webp",
    label: "PNG vs JPG vs WebP: which one to use",
  },
  "heic-to-jpg": {
    to: "/guides/heic-to-jpg-guide",
    label: "HEIC to JPG: why iPhone photos need converting",
  },
};

// The captions tool (editor, preview, job logic) is large and used by one page, so it loads only there instead of
// adding to every visitor's first download. The placeholder keeps the page the same height until it arrives.
const AutoCaptionsTool = lazy(() => import("../tools/AutoCaptionsTool").then((module) => ({ default: module.AutoCaptionsTool })));

/** The lazy tool loads only in the browser. Prerendering and hydration both show the placeholder, so they agree (a lazy component cannot render on the server). */
function LazyCaptionsTool() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const fallback = <div className="tool-loading" style={{ minHeight: 640 }} role="status" aria-live="polite">Loading the captions tool…</div>;
  return ready ? <Suspense fallback={fallback}><AutoCaptionsTool /></Suspense> : fallback;
}

function ToolRenderer({ slug }: { slug: string }) {
  if (slug === "compress") return <CompressTool />;
  if (slug === "resize") return <ResizeTool />;
  if (slug === "trim") return <TrimTool />;
  if (slug === "convert") return <ConvertTool />;
  if (slug === "audio") return <AudioTool />;
  if (slug === "frame") return <FrameTool />;
  if (slug === "captions") return <CaptionsTool />;
  if (slug === "auto-captions") return <LazyCaptionsTool />;
  if (slug === "compress-image") return <CompressImageTool />;
  if (slug === "resize-image") return <ResizeImageTool />;
  if (slug === "convert-image") return <ConvertImageTool />;
  if (slug === "heic-to-jpg") return <HeicTool />;
  if (hasMoreTool(slug)) return <MoreTool slug={slug} />;
  return null;
}

export function ToolPage() {
  const { slug = "" } = useParams();
  const tool = toolBySlug(slug);
  const { body, status: articleStatus } = useToolArticle(slug);
  const textReady = usePageText(slug);

  if (!tool) return <NotFoundPage />;

  const hasLongForm = hasToolBody(slug);
  const faqs = toolFaqs(slug, tool.faqs);
  const related = tool.related.map((item) => TOOLS.find((entry) => entry.slug === item)).filter(Boolean);
  const toolGuides = guidesForTool(tool.slug, GUIDES);
  // Plain links to the rest of this tool's group, so every tool is reachable from its neighbours and not only from three picks.
  const category = TOOL_CATEGORIES.find((entry) => entry.slugs.includes(tool.slug));
  const moreInGroup = category ? toolsInCategory(category).filter((entry) => entry.slug !== tool.slug && !tool.related.includes(entry.slug)) : [];

  return (
    <>
      <Seo path={`/tools/${tool.slug}`} refresh={hasLongForm ? Boolean(body) : tool.pages ? textReady : undefined} />
      <div className="shell page">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <Link to="/tools">Tools</Link>
          <ChevronRight size={14} />
          <span>{tool.name}</span>
        </nav>

        <header className="tool-hero">
          <div className="tool-hero-copy">
            <h1>{tool.title || tool.name}</h1>
            <p>{tool.intro}</p>
            <ul className="trust-list trust-inline" aria-label="What every tool includes">
              <li>
                <Lock size={16} /> No upload
              </li>
              <li>
                <Zap size={16} /> No account
              </li>
              <li>
                <ShieldCheck size={16} /> No watermark
              </li>
            </ul>
          </div>
        </header>

        <ToolRenderer slug={tool.slug} />

        <div className="tool-lower">
          <section className="tool-steps">
            <h2>{tool.pages === "record" ? "From record to download, with no upload" : "From file to download, with no upload bar"}</h2>
            <ol className="steps">
              {tool.steps.map((step, index) => (
                <li key={step.name} id={`step-${index + 1}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <strong>{step.name}</strong>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <aside className="tool-side-card" aria-label="Good to know">
            <h3>Good to know</h3>
            {tool.pages === "record" ? (
              <p>
                Your browser's own recorder makes the file and holds it in this tab's memory. This page shows no ads.
                Download the recording before you close the tab.
              </p>
            ) : tool.kind === "image" ? (
              <p>
                Image work happens in a canvas in this tab. Photos above 16.7 megapixels are capped for browser safety,
                JPG cannot store transparency, and the first HEIC conversion may download a one-time local decoder. Keep
                the original file until you have checked the preview.
              </p>
            ) : tool.kind === "audio" ? (
              <p>
                Sound is processed by FFmpeg running in this tab, so the file stays on your device. Most jobs take a few
                seconds per minute of sound on a laptop and longer on a phone. Keep the original until you have listened to
                the result.
              </p>
            ) : (
              <p>
                Browser encoding uses your device's memory. Close other heavy tabs, keep the original file, and prefer a
                desktop for large files.
              </p>
            )}
            <Link
              className="text-link"
              to={IMAGE_GUIDES[tool.slug]?.to ?? (tool.kind === "audio" ? "/tools/audio" : "/guides/reduce-video-file-size-without-losing-quality")}
            >
              {IMAGE_GUIDES[tool.slug]?.label ?? (tool.kind === "audio" ? "Need the sound from a video? Extract it" : "How to reduce size without losing quality")}{" "}
              <ArrowRight size={15} />
            </Link>
          </aside>
        </div>

        {hasLongForm && articleStatus === "loading" && (
          <section className="tool-content-loading" role="status" aria-live="polite" aria-busy="true">
            <span className="loading-mark" aria-hidden="true" />
            <h2>Loading the detailed guide…</h2>
            <p>The tool above is ready to use. Extra settings advice and troubleshooting will appear here.</p>
          </section>
        )}

        {hasLongForm && articleStatus === "error" && (
          <section className="tool-content-loading" role="status" aria-live="polite">
            <h2>The detailed guide could not be loaded.</h2>
            <p>The tool and common questions still work. Reload the page to try loading the extra guide again.</p>
          </section>
        )}

        {body && (
          <section className="tool-content" aria-labelledby="tool-guide-title">
            <header className="tool-content-head">
              <span className="eyebrow eyebrow-sky">Practical guide</span>
              <h2 id="tool-guide-title">{body.title}</h2>
              <p>{body.intro}</p>
            </header>
            {body.sections.map((section) => (
              <ContentSection key={section.heading} section={section} />
            ))}
          </section>
        )}

        <FormatCompat slug={tool.slug} toolName={tool.name} />

        {!isAdFreePath(`/tools/${tool.slug}`) && <AdSlot slot={import.meta.env.VITE_ADSENSE_SLOT_ARTICLE} className="ad-inline" />}

        <ContentFaqs faqs={faqs} heading={`${tool.name}: common questions`} />

        {toolGuides.length > 0 && (
          <section className="related-section">
            <h2>Guides for {tool.name.toLowerCase()}</h2>
            <div className="guide-grid">
              {toolGuides.map((guide) => (
                <Link key={guide.slug} className="guide-card" to={`/guides/${guide.slug}`}>
                  <span className="mono-label">{guide.category}</span>
                  <strong>{guide.title}</strong>
                  <p>{guide.excerpt}</p>
                  <span className="guide-meta">
                    {guide.readingMinutes} min read <ArrowRight size={14} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="related-section">
            <h2>Related tools</h2>
            <div className="tool-grid tool-grid-small">
              {related.map((item) =>
                item ? (
                  <Link key={item.slug} className="tool-card" to={`/tools/${item.slug}`}>
                    <span className={`tool-card-icon icon-${item.accent}`}>
                      <ToolIcon icon={item.icon} />
                    </span>
                    <strong>{item.name}</strong>
                    <p>{item.short}</p>
                    <span className="tool-card-link">
                      Open tool <ArrowRight size={14} />
                    </span>
                  </Link>
                ) : null,
              )}
            </div>
          </section>
        )}

        {category && moreInGroup.length > 0 && (
          <section className="related-section">
            <h2>
              More {category.kind} tools: {category.label}
            </h2>
            <ul className="popular-list">
              {moreInGroup.map((entry) => (
                <li key={entry.slug}>
                  <Link to={`/tools/${entry.slug}`}>
                    {entry.name} <ArrowRight size={14} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
