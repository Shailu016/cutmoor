import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { Link } from "../components/Link";
import { Seo } from "../components/Seo";
import { BENCHMARK_ROWS, BROWSER_RUNS, reductionPercent } from "../content/benchmarks";
import { cardPicture } from "../lib/card-art";
import { formatBytes } from "../lib/format";
import { TESTED_SETUP } from "../lib/formats";
import { SHARED_LIMITS } from "../lib/shared-facts";

function SampleComparison({ slug, title }: { slug: string; title: string }) {
  const row = BENCHMARK_ROWS.find((item) => item.slug === slug);
  if (!row) return null;
  const suffix = row.art.mode === "strip" ? "-strip" : "";
  return (
    <figure className="benchmark-compare">
      <figcaption>
        <strong>{title}</strong>
        <span>
          {formatBytes(row.art.beforeBytes)} → {formatBytes(row.art.afterBytes)}
        </span>
      </figcaption>
      <div>
        <img src={cardPicture(slug, `before${suffix}`)} alt={`${title}: generated source before processing`} width={row.art.before.w} height={row.art.before.h} loading="lazy" />
        <img src={cardPicture(slug, `after${suffix}`)} alt={`${title}: real tool output after processing`} width={row.art.after.w} height={row.art.after.h} loading="lazy" />
      </div>
      <p>Generated source at left; the tool's real output at right. Compare at full size before drawing a quality conclusion.</p>
    </figure>
  );
}

export function BenchmarksPage() {
  return (
    <>
      <Seo path="/benchmarks" />
      <div className="shell page">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Benchmarks</span>
        </nav>

        <header className="page-hero">
          <span className="eyebrow eyebrow-sky">Evidence, not adjectives</span>
          <h1>Benchmarks and test methodology</h1>
          <p>
            What Cutmoor has actually run, what the numbers mean, and where the evidence stops. File-size results are
            not quality scores, and a desktop result is not a promise for every phone.
          </p>
        </header>

        <section className="article-section" id="methodology">
          <h2>How we test</h2>
          <p>
            A format is called <strong>Supported</strong> only after a real file went through the tool, or through the
            same reader that tool uses, and the output opened. Something that works with a restriction is marked <strong>Limited</strong>. A format
            the tool refuses is <strong>Unsupported</strong>.
          </p>
          <ol className="article-list">
            <li>Use a file with known dimensions, duration, codecs, byte size, and—where recorded—a SHA-256 fingerprint.</li>
            <li>Run the public tool page or the same underlying function, not a separate mock encoder.</li>
            <li>Record the output bytes, dimensions, duration, decode result, and any browser or device failure.</li>
            <li>Keep generated samples labelled as generated. They are useful for repeatable tests, not camera footage.</li>
            <li>Publish limitations next to the result. A stopped run, extrapolation, or single-device measurement is not a universal benchmark.</li>
          </ol>
        </section>

        <section className="article-section" id="browser-tests">
          <h2>Which browsers we ran</h2>
          <p>
            On {TESTED_SETUP.date} we opened {BROWSER_RUNS.tools} tools one after another in three browsers on a Windows computer, gave each one a real
            file through its own page, pressed its button, then opened every file it produced to make sure the picture or sound was really there.
          </p>
          <div className="table-wrap" tabIndex={0} role="group" aria-label="Table: browsers we ran">
            <table>
              <thead>
                <tr>
                  <th scope="col">Browser</th>
                  <th scope="col">Tools that finished</th>
                  <th scope="col">What we noticed</th>
                </tr>
              </thead>
              <tbody>
                {BROWSER_RUNS.rows.map((row) => (
                  <tr key={row.browser}>
                    <th scope="row">{row.browser}</th>
                    <td>{row.finished}</td>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>{BROWSER_RUNS.outside}</p>
        </section>

        <section className="article-section" id="shared-limits">
          <h2>Limits every tool shares</h2>
          <p>These are true on every tool page, so we say them once here.</p>
          <dl className="format-facts">
            {SHARED_LIMITS.map((item) => (
              <div key={item.title}>
                <dt>{item.title}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="article-section" id="recorded-runs">
          <h2>Recorded sample runs</h2>
          <p>
            These figures come from the repository's real tool-page capture run. The input scenes were drawn in code,
            the output files were produced by the tools, and the byte counts are stored with the generated card data.
            That run did not store processing time or SSIM/VMAF, so neither is claimed here.
          </p>
          <div className="table-wrap" tabIndex={0} role="group" aria-label="Table: sample files and results">
            <table>
              <thead>
                <tr>
                  <th>Tool and setting</th>
                  <th>Input</th>
                  <th>Output</th>
                  <th>Recorded change</th>
                </tr>
              </thead>
              <tbody>
                {BENCHMARK_ROWS.map((row) => (
                  <tr key={row.slug}>
                    <td>
                      <Link to={`/tools/${row.slug}`}>{row.title}</Link>
                      <br />
                      <small>{row.setting}</small>
                    </td>
                    <td>
                      {formatBytes(row.art.beforeBytes)}
                      <br />
                      <small>
                        {row.art.before.w}×{row.art.before.h}
                        {row.art.before.duration ? ` · ${row.art.before.duration.toFixed(1)} s` : ""}
                      </small>
                    </td>
                    <td>
                      {formatBytes(row.art.afterBytes)}
                      <br />
                      <small>
                        {row.art.after.w}×{row.art.after.h}
                        {row.art.after.duration ? ` · ${row.art.after.duration.toFixed(3)} s` : ""}
                      </small>
                    </td>
                    <td>
                      {reductionPercent(row.art)}% fewer bytes
                      {row.slug === "trim" ? " because the selected range is shorter" : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="table-caption">Recorded outputs, not comparative claims about other products or devices.</p>
          </div>
        </section>

        <section className="article-section" id="visual-checks">
          <h2>Look at the output, not only the percentage</h2>
          <p>
            A smaller file can still be a worse file. These side-by-side frames are included so the size result can be
            checked visually. They are illustrative samples, not a perceptual-quality benchmark.
          </p>
          <SampleComparison slug="compress" title="Video compression sample" />
          <SampleComparison slug="compress-image" title="Image compression sample" />
        </section>

        <section className="article-section" id="large-files">
          <h2>Very large files</h2>
          <p>
            Compress video reads a file in pieces, so it does not need the whole video in memory. We check that the reading, saving, cancelling
            and cleaning up still work past the 2 GB mark with a specially made 2.9 GB test file. Most of that file is empty space, so this is
            a check of the plumbing and not a promise that a video that large will finish on your device.
          </p>
          <p>
            What decides it is your own setup: free disk space, memory, the type of video and what else is open. Keep the original,
            close heavy tabs, and try a short cut of the file first.
          </p>
        </section>

        <section className="article-section" id="privacy-checks">
          <h2>Privacy and network checks</h2>
          <p>
            The recorded live-site check on 21 November 2026 exercised all 34 then-current tools. The observed outside requests were
            advertising, Cloudflare visit counting, and the FFmpeg program download. No observed request carried a
            selected media file or file name.
          </p>
          <ul className="article-list">
            <li>
              <ShieldCheck size={16} /> Media processing stays in the browser; the application does not upload the selected file.
            </li>
            <li>
              <Check size={16} /> The Auto captions page has a stricter CSP and does not load advertising scripts.
            </li>
            <li>
              <Check size={16} /> Remote program/model files are checked against pinned SHA-256 fingerprints before use.
            </li>
          </ul>
          <p>
            This is a point-in-time observation, not a claim about future dependencies. The Auto captions route is
            isolated with browser-enforced headers; other tool routes rely on the application's own network behavior.
          </p>
        </section>

        <section className="article-section" id="caption-evaluation">
          <h2>Caption accuracy</h2>
          <p>
            We do not publish an accuracy figure for Auto captions. A single number would mislead, because the result depends on the speaker,
            the room and the language far more than on the tool. Read the captions against the video before you post them.
          </p>
        </section>

        <section className="article-section" id="reproduce">
          <h2>Reproduce the checks</h2>
          <p>
            With the repository's browser tooling installed and the Vite dev server running, these commands repeat the
            checks. The generated-card capture script also accepts a preview-server URL.
          </p>
          <ul className="article-list">
            <li><code>npm ci</code> and <code>npm run typecheck</code></li>
            <li><code>npm test</code> for pure logic, format, parser, and lifecycle regressions</li>
            <li><code>npm run build</code> followed by <code>npm run budget</code></li>
            <li><code>node scripts/verify/formats.mjs</code> for format-path verification</li>
            <li><code>node scripts/verify/large-video.mjs &lt;preview-origin&gt;</code> for large-offset and storage-lifecycle checks</li>
            <li><code>node scripts/make-card-art.mjs &lt;preview-origin&gt;</code> to repeat the real tool-page captures</li>
          </ul>
          <p>
            Read the <Link className="text-link" to="/editorial">editorial policy</Link> for how corrections are handled, or the{" "}
            <Link className="text-link" to="/changelog">changelog</Link> for recent changes to tools and evidence.
          </p>
        </section>

        <div className="article-cta">
          <div>
            <h2>Try the tool on your own file.</h2>
            <p>Your result depends on your file and device. The original stays untouched.</p>
          </div>
          <div className="article-cta-actions">
            <Link className="button button-primary" to="/tools/compress">
              Compress video <ArrowRight size={16} />
            </Link>
            <Link className="button button-ghost" to="/tools/compress-image">
              Compress image
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
