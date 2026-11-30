/**
 * Pages that must never load or show ads. The auto-captions page runs on a strict Content-Security-Policy
 * that only allows our own model host, and its privacy promise says it loads nothing from advertisers.
 * Every place that adds an ad script, an ad meta tag or an ad slot asks this first.
 */
import { metaForPath } from "./seo";

const AD_FREE_PREFIXES = ["/tools/auto-captions"];

export function isAdFreePath(pathname: string): boolean {
  const path = (pathname.split("?")[0].split("#")[0] || "/").replace(/\/+$/, "") || "/";
  return AD_FREE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/**
 * True when going from one page to the other crosses into or out of an ad-free page. Those pages are served
 * with their own security headers (a strict Content-Security-Policy, cross-origin isolation), and browsers only
 * apply headers on a real page load. A client-side navigation would keep the old page's rules on the new
 * page, which would break the ads on one side and the isolation on the other. So such links reload the page.
 */
export function crossesAdFreeBoundary(fromPath: string, toPath: string): boolean {
  return isAdFreePath(fromPath) !== isAdFreePath(toPath);
}

/** Ads belong on substantive discovery/tool/article pages, not legal, contact, utility, or security-isolated pages. */
export function canServeAds(pathname: string): boolean {
  if (isAdFreePath(pathname) || metaForPath(pathname).noindex) return false;
  const path = (pathname.split("?")[0].split("#")[0] || "/").replace(/\/+$/, "") || "/";
  return (
    path === "/" ||
    path === "/tools" ||
    path.startsWith("/tools/") ||
    path === "/guides" ||
    path.startsWith("/guides/")
  );
}

/** Auto ads cannot be unloaded by React, so crossing this policy boundary needs a new document. */
export function crossesAdServingBoundary(fromPath: string, toPath: string): boolean {
  return canServeAds(fromPath) !== canServeAds(toPath);
}
