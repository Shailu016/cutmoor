# Verification scripts

These scripts back the claims on the site: the "Supported / Limited /
Unsupported" statuses in `src/lib/formats.ts`, the maximum tested file size,
and the privacy statement on `/privacy`. Re-run them whenever the encoder, a
tool's FFmpeg arguments, or the image pipeline changes, then update the
`TESTED_SETUP` date and any status that changed.

They are not part of the build and need a browser driver that is not a project
dependency:

```bash
npm install --no-save puppeteer-core
```

Set `CHROME_PATH` to a Chrome or Chromium binary if it is not in the default
Windows location.

| Script | What it does | Needs |
| --- | --- | --- |
| `formats.mjs <base-url> <out.json>` | Creates real sample files in each video and image format, runs them through each tool's real code path, and checks that every output decodes. Prints each result as it happens. | `npm run dev` |
| `extra.mjs` | WebM input (a VP9 file recorded by the browser, plus VP8) and a ~100 MB 1080p large-file compress. | `npm run dev` on port 5174 |
| `layout-shift.mjs <base-url> [desktop\|mobile]` | Steps through every homepage demo tab and state and fails if the demo changes size, the headline moves, a control row overflows, or the browser's layout-shift score is above 0.02. | `npm run dev` |
| `tool-layout.mjs <base-url> [desktop\|laptop\|mobile] [tool,tool]` | Runs a real job on every tool page and fails if the output panel changes size, anything below the tool moves, the panel is taller than the window, the Download button is hidden, a job fails, or the layout-shift score is above 0.02. | `npm run dev` |
| `network.mjs <url> <file> <out.json>` | Loads a deployed tool page, runs a real job on a file, and records every network request, including the encoder's worker. Reports any request that carries a body. | The live or preview site |
| `seo.mjs [origin]` | Compares generated HTML/sitemap/route-manifest sets, checks canonicals, robots, JSON-LD, internal links/assets, hash targets, ad suppression, and exact legacy redirect rules. | `npm run build` |
| `redirects-http.mjs <base-url>` | Issues GET and HEAD requests for every retired URL and asserts the 301 status and exact Location target. | Running dev or preview server |
| `more-image-tools.mjs <base-url> --only=...` | Drives real image-tool pages and conversion presets, checks the selected output/accept state before upload, and validates output bytes/pixels. | Running dev or preview server plus Chrome |

`formats.mjs` and `extra.mjs` import `/src/lib/*.ts` straight from the Vite dev
server, so they exercise the same functions the tools use.

## What they found (2026-11-13, Chrome 157)

- The VP9 encoder crashes the single-thread WebAssembly core with `memory access
  out of bounds` in every configuration tried, including a real Convert job on
  the live site. Convert to WebM now uses VP8 + Vorbis, which works in the tested build.
- Audio extraction from a video with no sound used to fail with a bare
  "encoder exited with code 1"; it now says the file has no audio track.
- During a real compress job on the live site, the only requests were `GET`s for
  the encoder (unpkg.com) and the page's own worker script. No request carried the
  file, and the largest request body in the whole session was 848 bytes.


`a11y.mjs`, `layout-shift.mjs` and `tool-layout.mjs` answer the encoder's CDN requests from the installed `@ffmpeg/core` (`local-core.mjs`), so they do not depend on unpkg. The bytes are identical and the page still checks their SHA-256. Set `USE_CDN_CORE=1` to fetch from the real CDN. CI also runs the static SEO/redirect checks, live GET/HEAD redirect checks, image conversion smoke tests, and native eval CLIs on Node 24 and 26 through `.github/workflows/gates.yml`.
