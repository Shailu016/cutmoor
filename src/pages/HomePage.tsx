import { ArrowRight, Check } from "lucide-react";
import { AdSlot } from "../components/AdSlot";
import { DemoStage } from "../components/DemoStage";
import { FormatSummary } from "../components/FormatSummary";
import { DropBench } from "../components/home/DropBench";
import { ToolDirectory } from "../components/home/ToolDirectory";
import { Link } from "../components/Link";
import { Seo } from "../components/Seo";
import { GUIDES } from "../content/guides";
import { HOME_FAQS } from "../lib/seo";
import { TOOLS } from "../lib/tools";

const FEATURED_GUIDES = [
  "compress-video-for-whatsapp",
  "social-media-image-sizes",
  "heic-to-jpg-guide",
  "png-vs-jpg-vs-webp",
];

const POPULAR_TASKS = [
  { label: "Compress video for WhatsApp", to: "/guides/compress-video-for-whatsapp" },
  { label: "Compress video for Discord", to: "/guides/compress-video-for-discord" },
  { label: "Crop video to 9:16", to: "/guides/crop-video-to-9-16" },
  { label: "Convert MOV to MP4", to: "/guides/convert-mov-to-mp4" },
  { label: "HEIC to JPG", to: "/tools/heic-to-jpg" },
  { label: "Extract audio from video", to: "/guides/extract-audio-from-video" },
  { label: "Compress image to a target size", to: "/tools/compress-image" },
  { label: "Social media image sizes", to: "/guides/social-media-image-sizes" },
  { label: "Trim a video online", to: "/guides/trim-video-online" },
  { label: "SRT to VTT", to: "/guides/convert-srt-to-vtt" },
  { label: "Add captions without uploading", to: "/guides/how-to-add-captions-to-a-video-without-uploading" },
  { label: "Merge videos", to: "/tools/merge-videos" },
  { label: "GIF to MP4", to: "/tools/gif-to-mp4" },
  { label: "WebP to JPG", to: "/tools/convert-image/?from=webp&to=jpg" },
  { label: "PNG to JPG", to: "/tools/convert-image/?from=png&to=jpg" },
  { label: "Remove location from a photo", to: "/tools/remove-photo-metadata" },
  { label: "Blur a face in a photo", to: "/tools/blur-image" },
  { label: "Mute a video", to: "/tools/mute-video" },
  { label: "Rotate a video", to: "/tools/rotate-video" },
];

export function HomePage() {
  const featuredGuides = FEATURED_GUIDES.map((slug) => GUIDES.find((guide) => guide.slug === slug)).filter(
    (guide): guide is (typeof GUIDES)[number] => Boolean(guide),
  );

  return (
    <div className="home-page">
      <Seo path="/" />
      <section className="shell lp-hero">
        <div className="lp-intro">
          <h1>
            Edit video &amp; photos. <span>Never upload a thing.</span>
          </h1>
          <p>
            {TOOLS.length} free tools for video, images and audio. Your files are processed on your device and are never
            uploaded.
          </p>
          <ul>
            <li>
              <Check size={16} aria-hidden="true" /> No account
            </li>
            <li>
              <Check size={16} aria-hidden="true" /> No watermark
            </li>
            <li>
              <Check size={16} aria-hidden="true" /> Phone and desktop
            </li>
          </ul>
        </div>
        <DropBench />
      </section>

      <ToolDirectory />

      <section className="lp-proof on-dark" aria-labelledby="proof-heading">
        <div className="shell lp-proof-grid">
          <div>
            <h2 id="proof-heading">The upload is the slowest part. So we removed it.</h2>
            <p>
              Cutmoor opens your file in the browser, works on it with WebAssembly or the canvas API, and saves the result
              to your downloads folder. Your device&apos;s memory is the limit, not a subscription tier.
            </p>
            <h3>Check it yourself</h3>
            <ol>
              <li>Open your browser&apos;s developer tools and choose the Network tab.</li>
              <li>Run any tool, or the demo here.</li>
              <li>
                You will see the page&apos;s own files and, on some pages, ad and visit-count requests. Your file never
                appears in a request.
              </li>
            </ol>
            <p className="lp-proof-links">
              <Link to="/privacy">How local processing works</Link>
              <Link to="/about">How Cutmoor works</Link>
              <Link to="/benchmarks">Benchmarks &amp; methodology</Link>
              <Link to="/changelog">Changelog</Link>
            </p>
          </div>
          <DemoStage />
        </div>
      </section>

      <div className="shell">
        <AdSlot slot={import.meta.env.VITE_ADSENSE_SLOT_HOME} className="ad-inline" />
      </div>

      <section className="shell lp-section lp-split" aria-labelledby="jobs-heading">
        <div>
          <h2 id="jobs-heading">Common jobs</h2>
          <ul className="lp-tasks">
            {POPULAR_TASKS.map((task) => (
              <li key={task.to}>
                <Link to={task.to}>{task.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="lp-head">
            <h2>Know the limit first</h2>
            <Link className="text-link" to="/guides">
              All guides <ArrowRight size={15} />
            </Link>
          </div>
          <ul className="lp-guides">
            {featuredGuides.map((guide) => (
              <li key={guide.slug}>
                <Link to={`/guides/${guide.slug}`}>
                  <strong>{guide.title}</strong>
                  <span>
                    {guide.category} · {guide.readingMinutes} min read
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FormatSummary />

      <section className="shell lp-section lp-faq" aria-labelledby="faq-heading">
        <h2 id="faq-heading">Before your first file</h2>
        <div className="faq-list">
          {HOME_FAQS.map((faq) => (
            <details key={faq.question} className="faq">
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
