/**
 * Pages that must never load or show ads. The auto-captions and recorder pages run on strict Content-Security-Policies
 * that keep out other hosts, and their privacy promise says they load nothing from advertisers.
 * Every place that adds an ad script, an ad meta tag or an ad slot asks this first.
 */
import { metaForPath } from "./seo";

/** The recorders use the camera or microphone, so they carry no ads and a policy of their own (public/_headers). */
export const RECORDER_PATHS = ["/tools/screen-recorder", "/tools/webcam-recorder", "/tools/voice-recorder"];
const AD_FREE_PREFIXES = ["/tools/auto-captions", ...RECORDER_PATHS];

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
  return headerZone(fromPath) !== headerZone(toPath);
}

/** Pages in one zone are served with the same security headers. */
function headerZone(pathname: string): "open" | "captions" | "recorder" {
  if (!isAdFreePath(pathname)) return "open";
  return RECORDER_PATHS.some((path) => pathname.startsWith(path)) ? "recorder" : "captions";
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
