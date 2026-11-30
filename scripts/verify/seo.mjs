#!/usr/bin/env node
/**
 * Static SEO/release checks for the prerendered site.
 *
 * Run after `npm run build`:
 *   node scripts/verify/seo.mjs [origin]
 */
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";

const root = process.cwd();
const dist = join(root, "dist");
const requestedOrigin = process.argv[2] || process.env.VITE_SITE_URL;
const failures = [];

async function* files(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else yield path;
  }
}

const routeOf = (rel) => (rel === "index.html" ? "/" : rel === "404.html" ? "/404.html" : `/${rel.replace(/index\.html$/, "").replace(/\/$/, "")}`);
const normalizeRoute = (path) => path.split(/[?#]/)[0].replace(/\/$/, "") || "/";
const htmlCache = new Map();
const htmlFiles = [];
for await (const file of files(dist)) {
  if (!file.endsWith(".html")) continue;
  htmlFiles.push(file);
  const rel = relative(dist, file).replaceAll("\\", "/");
  htmlCache.set(routeOf(rel), await readFile(file, "utf8"));
}
const htmlByPath = new Map(htmlFiles.map((file) => [routeOf(relative(dist, file).replaceAll("\\", "/")), file]));

let routeManifest = { prerender: [], indexable: [] };
try {
  const parsed = JSON.parse(await readFile(join(dist, "route-manifest.json"), "utf8"));
  if (!Array.isArray(parsed.prerender) || !Array.isArray(parsed.indexable)) throw new Error("invalid manifest");
  routeManifest = parsed;
} catch {
  failures.push("Missing or invalid dist/route-manifest.json");
}
const expectedPrerender = new Set(routeManifest.prerender.map(normalizeRoute));
const expectedIndexable = new Set(routeManifest.indexable.map(normalizeRoute));
const actualPrerender = new Set([...htmlByPath.keys()].filter((route) => route !== "/404.html"));
for (const route of expectedPrerender) if (!actualPrerender.has(route)) failures.push(`Expected prerendered route is missing: ${route}`);
for (const route of actualPrerender) if (!expectedPrerender.has(route)) failures.push(`Unexpected prerendered route: ${route}`);

const generatedText = new Map();
for (const name of ["sitemap.xml", "llms.txt", "llms-full.txt", "feed.xml", "robots.txt"]) {
  try {
    generatedText.set(name, await readFile(join(dist, name), "utf8"));
  } catch {
    failures.push(`Missing required generated file: ${name}`);
    generatedText.set(name, "");
  }
}
const sitemap = generatedText.get("sitemap.xml");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (sitemapUrls.length === 0) failures.push("sitemap.xml contains no URLs");
if (new Set(sitemapUrls).size !== sitemapUrls.length) failures.push("sitemap.xml contains duplicate URLs");
const origin = (requestedOrigin || (sitemapUrls[0] ? new URL(sitemapUrls[0]).origin : "https://cutmoor.com")).replace(/\/$/, "");
const sitemapPaths = new Set(sitemapUrls.map((url) => normalizeRoute(new URL(url).pathname)));
for (const route of expectedIndexable) if (!sitemapPaths.has(route)) failures.push(`Indexable route missing from sitemap: ${route}`);
for (const route of sitemapPaths) if (!expectedIndexable.has(route)) failures.push(`Unexpected sitemap route: ${route}`);

for (const url of sitemapUrls) {
  const parsed = new URL(url);
  const path = normalizeRoute(parsed.pathname);
  if (parsed.origin !== origin) failures.push(`Sitemap URL uses the wrong origin: ${url}`);
  if (!htmlByPath.has(path)) failures.push(`Sitemap URL has no generated HTML: ${path}`);
}

const adSuppressed = new Set([
  "/tools/auto-captions", "/about", "/contact", "/privacy", "/terms", "/cookies", "/editorial", "/licences", "/benchmarks", "/changelog", "/404.html",
]);
const idCache = new Map();
const idsFor = async (route) => {
  if (idCache.has(route)) return idCache.get(route);
  const html = htmlCache.get(route) ?? "";
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  idCache.set(route, ids);
  return ids;
};

for (const [route, html] of htmlCache) {
  if (html.includes("localhost:")) failures.push(`${route}: generated HTML contains localhost`);
  const robots = [...html.matchAll(/<meta\s+name="robots"\s+content="([^"]+)"/g)].map((match) => match[1]);
  if (robots.length !== 1) failures.push(`${route}: expected one robots directive, found ${robots.length}`);
  if (robots[0] && !/^(index, follow|noindex, follow|noindex, nofollow)/.test(robots[0])) failures.push(`${route}: unexpected robots directive ${robots[0]}`);
  const noindex = robots[0]?.startsWith("noindex") ?? false;
  const canonicals = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/g)].map((match) => match[1]);
  if (noindex && canonicals.length !== 0) failures.push(`${route}: noindex page should not declare a canonical`);
  if (!noindex) {
    if (canonicals.length !== 1) failures.push(`${route}: expected one canonical, found ${canonicals.length}`);
    else if (canonicals[0] !== `${origin}${route === "/" ? "/" : `${route}/`}`) failures.push(`${route}: canonical is ${canonicals[0]}`);
  }
  if (noindex) {
    for (const [name, text] of generatedText) if (text.includes(`${origin}${route === "/" ? "/" : `${route}/`}`)) failures.push(`${route}: noindex URL appears in ${name}`);
  }
  if (noindex || adSuppressed.has(route)) {
    if (/google-adsense-account|adsbygoogle\.js|data-cutmoor-ads/.test(html)) failures.push(`${route}: ad script or account meta appears on an ad-suppressed page`);
  }

  for (const match of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(match[1]);
      if (data["@context"] !== "https://schema.org" || !Array.isArray(data["@graph"])) failures.push(`${route}: JSON-LD graph is malformed`);
    } catch {
      failures.push(`${route}: JSON-LD is not valid JSON`);
    }
  }

  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const href = match[1];
    if (href.startsWith("#")) {
      const id = decodeURIComponent(href.slice(1));
      if (id && !(await idsFor(route)).has(id)) failures.push(`${route}: missing hash target ${href}`);
      continue;
    }
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    const hashAt = href.indexOf("#");
    const hash = hashAt >= 0 ? href.slice(hashAt + 1) : "";
    const rawPath = href.split("?")[0].split("#")[0];
    const path = decodeURIComponent(rawPath).replace(/\/$/, "") || "/";
    if (htmlByPath.has(path)) {
      if (hash && !(await idsFor(path)).has(decodeURIComponent(hash))) failures.push(`${route}: link ${href} targets a missing element`);
      continue;
    }
    try {
      await stat(join(dist, path.replace(/^\/+/, "")));
    } catch {
      failures.push(`${route}: internal link or asset is missing: ${href}`);
    }
  }
  for (const match of html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
    const src = match[1];
    if (!src.startsWith("/") || src.startsWith("//")) continue;
    const path = decodeURIComponent(src.split(/[?#]/)[0]);
    try {
      await stat(join(dist, path.replace(/^\/+/, "")));
    } catch {
      failures.push(`${route}: image asset is missing: ${src}`);
    }
  }
}

const expectedRedirects = new Map([
  ["/tools/webp-to-jpg", "/tools/convert-image/?from=webp&to=jpg"],
  ["/tools/webp-to-jpg/", "/tools/convert-image/?from=webp&to=jpg"],
  ["/tools/png-to-jpg", "/tools/convert-image/?from=png&to=jpg"],
  ["/tools/png-to-jpg/", "/tools/convert-image/?from=png&to=jpg"],
  ["/tools/jpg-to-png", "/tools/convert-image/?from=jpg&to=png"],
  ["/tools/jpg-to-png/", "/tools/convert-image/?from=jpg&to=png"],
  ["/tools/svg-to-png", "/tools/convert-image/?from=svg&to=png"],
  ["/tools/svg-to-png/", "/tools/convert-image/?from=svg&to=png"],
  ["/tools/avif-to-jpg", "/tools/convert-image/?from=avif&to=jpg"],
  ["/tools/avif-to-jpg/", "/tools/convert-image/?from=avif&to=jpg"],
  ["/guides/webp-to-jpg-or-png", "/guides/png-vs-jpg-vs-webp/"],
  ["/guides/webp-to-jpg-or-png/", "/guides/png-vs-jpg-vs-webp/"],
]);
const actualRedirects = new Map();
let redirectsText = "";
try {
  redirectsText = await readFile(join(dist, "_redirects"), "utf8");
} catch {
  failures.push("Missing dist/_redirects; consolidated legacy URLs require host-level 301 rules.");
}
for (const raw of redirectsText.split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || line.startsWith("#")) continue;
  const [source, target, status] = line.split(/\s+/);
  if (!source || !target || status !== "301") failures.push(`Invalid 301 redirect: ${line}`);
  if (actualRedirects.has(source)) failures.push(`Duplicate redirect source: ${source}`);
  actualRedirects.set(source, target);
  if (target && !target.startsWith("/") && !target.startsWith("https://")) failures.push(`Redirect target should be local: ${line}`);
}
for (const [source, target] of expectedRedirects) {
  if (actualRedirects.get(source) !== target) failures.push(`Missing or incorrect redirect: ${source} -> ${target}`);
  const path = normalizeRoute(target);
  if (!htmlByPath.has(path)) failures.push(`Redirect target has no generated route: ${target}`);
}

if (failures.length) {
  console.error(`SEO verification failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log(`SEO verification passed: ${sitemapUrls.length} sitemap URLs, ${htmlFiles.length} HTML files, origin ${origin}.`);
