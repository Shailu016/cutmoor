import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Link } from "../components/Link";
import { ArrowRight, ChevronRight, Lock, ShieldCheck, Zap } from "lucide-react";
import { AdSlot } from "../components/AdSlot";
import { ContentFaqs, ContentSection } from "../components/ContentSection";
import { hasToolBody, toolFaqs, useToolArticle } from "../content/tool-content";
import { hasMoreTool, MoreTool } from "../tools/more/registry";
import { FormatCompat } from "../components/FormatCompat";
import { Seo } from "../components/Seo";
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
import { AvifTool } from "../tools/AvifTool";
import { guidesForTool } from "../content/guide-helpers";
import { GUIDES } from "../content/guides";
import { usePageText } from "../content/tool-pages";
import { MEASURED } from "../content/measured";
import { linkTools } from "../lib/rich-text";
import { isMinorTool } from "../lib/tool-tiers";
import { toolBySlug, TOOL_CATEGORIES, type ToolDef } from "../lib/tools";
import { NotFoundPage } from "./NotFoundPage";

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
  if (slug === "avif-to-jpg") return <AvifTool />;
  if (hasMoreTool(slug)) return <MoreTool slug={slug} />;
  return null;
}

export function ToolPage() {
  const { slug = "" } = useParams();
  const tool = toolBySlug(slug);
  const { body, status: articleStatus } = useToolArticle(slug);
  const textReady = usePageText(slug);
  const sections = useMemo(() => linkTools(body?.sections ?? [], slug), [body, slug]);

  if (!tool) return <NotFoundPage />;

  const hasLongForm = hasToolBody(slug);
  const faqs = toolFaqs(slug, tool.faqs);
  const toolGuides = guidesForTool(tool.slug, GUIDES);
  // The tools picked by hand for this one, then the rest of its group. A plain list of names keeps the page about this tool.
  const category = TOOL_CATEGORIES.find((entry) => entry.slugs.includes(tool.slug));
  const neighbours = [...new Set([...tool.related, ...(category?.slugs ?? [])])]
    .filter((item) => item !== tool.slug)
    .map(toolBySlug)
    .filter((entry): entry is ToolDef => Boolean(entry))
    .filter((entry) => tool.related.includes(entry.slug) || !isMinorTool(entry.slug));
  const measured = MEASURED[tool.slug];

  return (
    <>
      <Seo path={`/tools/${tool.slug}`} refresh={hasLongForm ? Boolean(body) : tool.pages ? textReady : undefined} />
      <div className="tool-band" data-scene="" data-kind={tool.kind}>
        <div className="shell">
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
        </div>
      </div>
      <div className="shell page tool-page">
        <ToolRenderer slug={tool.slug} />

        <div className="tool-lower">
          <section className="tool-steps">
            <h2>How to use {tool.name}</h2>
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

          {measured && (
            <aside className="tool-side-card" aria-label="Measured result">
              <h3>What we measured</h3>
              <p>{measured.text}</p>
              <Link className="text-link" to="/benchmarks/#browser-tests">
                How this was tested <ArrowRight size={15} />
              </Link>
            </aside>
          )}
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
              <h2 id="tool-guide-title">{body.title}</h2>
              <p>{body.intro}</p>
            </header>
            {sections.map((section) => (
              <ContentSection key={section.heading} section={section} />
            ))}
          </section>
        )}

        <FormatCompat slug={tool.slug} toolName={tool.name} />

        <AdSlot slot={import.meta.env.VITE_ADSENSE_SLOT_ARTICLE} className="ad-inline" />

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

        {neighbours.length > 0 && (
          <section className="related-section">
            <h2>Use it with</h2>
            <ul className="popular-list">
              {neighbours.map((entry) => (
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
