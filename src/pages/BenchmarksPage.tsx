import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { Link } from "../components/Link";
import { Seo } from "../components/Seo";
import { BENCHMARK_ROWS, reductionPercent } from "../content/benchmarks";
import { cardPicture } from "../lib/card-art";
import { formatBytes } from "../lib/format";
import { TESTED_SETUP } from "../lib/formats";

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
            A format is called <strong>Supported</strong> only after a real file went through the tool's real code path
            and the output decoded. A restriction or an unverified case is marked <strong>Limited</strong>. An
            unavailable path is <strong>Unsupported</strong>.
          </p>
          <ol className="article-list">
            <li>Use a file with known dimensions, duration, codecs, byte size, and—where recorded—a SHA-256 fingerprint.</li>
            <li>Run the public tool page or the same underlying function, not a separate mock encoder.</li>
            <li>Record the output bytes, dimensions, duration, decode result, and any browser or device failure.</li>
            <li>Keep generated samples labelled as generated. They are useful for repeatable tests, not camera footage.</li>
            <li>Publish limitations next to the result. A stopped run, extrapolation, or single-device measurement is not a universal benchmark.</li>
          </ol>
          <div className="callout">
            Verified setup recorded in the format table: {TESTED_SETUP.browser}, {TESTED_SETUP.date}.{" "}
            {TESTED_SETUP.scope}
          </div>
        </section>

        <section className="article-section" id="recorded-runs">
          <h2>Recorded sample runs</h2>
          <p>
            These figures come from the repository's real tool-page capture run. The input scenes were drawn in code,
            the output files were produced by the tools, and the byte counts are stored with the generated card data.
            That run did not store processing time or SSIM/VMAF, so neither is claimed here.
          </p>
          <div className="table-wrap">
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
          <h2>Large-file verification</h2>
          <p>
            The large-file harness builds a <strong>sparse 2.9 GiB MP4</strong> fixture by moving its media data past the
            2 GiB offset boundary. It is for testing large-offset reads, target planning, private-storage writes,
            cancellation, and cleanup—not a completed 2.9 GB MKV compression benchmark. No raw large-run report is
            published with the repository.
          </p>
          <p>
            A 1.3 GB, 4 h 40 min 4K AV1 case appears in planner tests, but without a retained raw run report it remains
            an <strong>unverified planning case</strong>, not a measured completion or speed result.
          </p>
          <p>
            Browser memory, codec, duration, hardware acceleration, free disk space, and other open tabs all change the
            outcome. Keep the original file, close heavy tabs, and treat any maximum as evidence from one setup—not a
            guarantee.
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
          <h2>Caption evaluation</h2>
          <p>
            The repository contains scoring tools for word error rate, script-aware error, timing error, and
            hallucination. The example fixtures are tests, not model results. A public caption-quality table will be
            published only with a real model, backend, device, dataset, and raw report.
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
