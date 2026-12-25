#!/usr/bin/env node
/**
 * Tells Bing, Yandex, Naver and Seznam which pages changed, through IndexNow, so they read them again in days instead
 * of weeks. (Google does not take part; it reads the sitemap.) Only public page addresses are sent.
 *
 *   node scripts/indexnow.mjs --before previous.xml   pages added, changed or removed since that sitemap
 *   node scripts/indexnow.mjs --all                   every page in dist/sitemap.xml, for the first use
 *   add --dry-run to print the list and send nothing
 *
 * Run after `npm run build` (it reads dist/sitemap.xml). Problems are printed and never fail a deploy.
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ENDPOINT = "https://api.indexnow.org/indexnow";
/** The most addresses one request may carry. */
const MAX_URLS = 10_000;

/** The addresses in a sitemap, each with its change date (or an empty string). */
export function sitemapEntries(xml) {
  const entries = new Map();
  for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1].trim();
    if (loc) entries.set(loc.replaceAll("&amp;", "&"), block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].trim() ?? "");
  }
  return entries;
}

/** Pages that are new, have a new change date, or are gone, plus the list page of any group that gained or lost one. */
export function changedUrls(before, after) {
  const changed = new Set();
  const lists = new Set();
  const listOf = (url) => {
    const [, group] = new URL(url).pathname.match(/^\/(tools|guides)\/[^/]+\/$/) ?? [];
    return group ? new URL(`/${group}/`, url).href : null;
  };
  for (const [url, date] of after) {
    if (before.has(url) && before.get(url) === date) continue;
    changed.add(url);
    if (!before.has(url)) lists.add(listOf(url));
  }
  for (const url of before.keys()) {
    if (after.has(url)) continue;
    changed.add(url);
    lists.add(listOf(url));
  }
  for (const url of lists) if (url && after.has(url)) changed.add(url);
  return [...changed];
}

/** The key is public by design: a file on the site named after it proves that the sender owns the site. */
export function findKey(names) {
  return names.map((name) => name.match(/^([0-9a-f]{32})\.txt$/)?.[1]).find(Boolean) ?? null;
}

export function payload(urls, key) {
  const { host, origin } = new URL(urls[0]);
  return { host, key, keyLocation: `${origin}/${key}.txt`, urlList: urls.slice(0, MAX_URLS) };
}

async function main(args) {
  const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const root = process.cwd();
  const after = sitemapEntries(await readFile(join(root, "dist", "sitemap.xml"), "utf8"));
  let urls = [...after.keys()];
  if (!args.includes("--all")) {
    const file = option("--before");
    const before = file ? sitemapEntries(await readFile(file, "utf8").catch(() => "")) : new Map();
    // Without the earlier list every page would look new, so nothing is sent.
    if (before.size === 0) return console.log("IndexNow: no earlier sitemap to compare with, so nothing was sent.");
    urls = changedUrls(before, after);
  }
  if (urls.length === 0) return console.log("IndexNow: no page changed.");
  if (urls.some((url) => new URL(url).protocol !== "https:")) return console.log("IndexNow: this build is not for the live site, so nothing was sent.");

  const key = findKey(await readdir(join(root, "public")));
  if (!key) return console.log("IndexNow: the key file is missing from public/, so nothing was sent.");
  console.log(`IndexNow: ${urls.length} page(s)\n${urls.map((url) => `  ${url}`).join("\n")}`);
  if (args.includes("--dry-run")) return;

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload(urls, key)),
    signal: AbortSignal.timeout(20_000),
  });
  // 200 means received; 202 means received, with the key file still to be checked.
  console.log(response.ok ? `IndexNow: accepted (${response.status}).` : `IndexNow: refused (${response.status}). ${(await response.text()).slice(0, 300)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv.slice(2)).catch((error) => console.log(`IndexNow: not sent. ${error.message}`));
}
