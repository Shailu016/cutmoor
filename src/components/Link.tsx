import type { MouseEvent } from "react";
import {
  Link as RouterLink,
  NavLink as RouterNavLink,
  useLocation,
  useNavigate,
  type LinkProps,
  type NavLinkProps,
  type To,
} from "react-router-dom";
import { crossesAdFreeBoundary, crossesAdServingBoundary } from "../lib/ad-free";
import { navigateWithTransition, staysOnPage } from "../lib/motion";
import { canonicalPath } from "../lib/paths";
import { loadGuideBody } from "../content/guide-content";
import { loadToolBody } from "../content/tool-content";

/**
 * The router's links, pointed at each page's real address (with its trailing
 * slash) so no internal link goes through a redirect. Use these everywhere
 * instead of importing Link from react-router-dom.
 *
 * A link into or out of an ad-free page (the captions tool) reloads the page for its security headers. Links that
 * cross the broader ad-serving policy boundary also reload so an already-loaded Auto ads script cannot persist on a
 * page where ads are suppressed.
 *
 * In-app navigations run inside a view transition where the browser supports one (see lib/motion.ts).
 */
function useResolved(to: To): { to: To; reloadDocument: boolean } {
  const here = useLocation().pathname;
  const resolved = typeof to === "string" ? canonicalPath(to) : to;
  const target = typeof resolved === "string" ? resolved : (resolved.pathname ?? here);
  return { to: resolved, reloadDocument: crossesAdFreeBoundary(here, target) || crossesAdServingBoundary(here, target) };
}

function preloadRouteContent(to: To): void {
  const path = typeof to === "string" ? to.split(/[?#]/)[0] : (to.pathname ?? "").split(/[?#]/)[0];
  const guide = /^\/guides\/([^/]+)\/?$/.exec(path)?.[1];
  const tool = /^\/tools\/([^/]+)\/?$/.exec(path)?.[1];
  if (guide) void loadGuideBody(guide);
  if (tool) void loadToolBody(tool);
}

type ClickOptions = Pick<LinkProps, "onClick" | "replace" | "state" | "preventScrollReset" | "target"> & { reload: boolean };

function useTransitionClick(to: To, { onClick, replace, state, preventScrollReset, target, reload }: ClickOptions) {
  const navigate = useNavigate();
  const here = useLocation();
  return (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      reload ||
      staysOnPage(to, here) ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (target && target !== "_self")
    ) {
      return;
    }
    preloadRouteContent(to);
    const went = navigateWithTransition(() => navigate(to, { replace, state, preventScrollReset }));
    if (went) event.preventDefault();
  };
}

export function Link({ to, reloadDocument, onClick, onMouseEnter, onFocus, ...rest }: LinkProps) {
  const resolved = useResolved(to);
  const reload = Boolean(reloadDocument || resolved.reloadDocument);
  const handleClick = useTransitionClick(resolved.to, { ...rest, onClick, reload });
  return (
    <RouterLink
      {...rest}
      to={resolved.to}
      reloadDocument={reload}
      onClick={handleClick}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        preloadRouteContent(resolved.to);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        preloadRouteContent(resolved.to);
      }}
    />
  );
}

export function NavLink({ to, reloadDocument, onClick, onMouseEnter, onFocus, ...rest }: NavLinkProps) {
  const resolved = useResolved(to);
  const reload = Boolean(reloadDocument || resolved.reloadDocument);
  const handleClick = useTransitionClick(resolved.to, { ...rest, onClick, reload });
  return (
    <RouterNavLink
      {...rest}
      to={resolved.to}
      reloadDocument={reload}
      onClick={handleClick}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        preloadRouteContent(resolved.to);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        preloadRouteContent(resolved.to);
      }}
    />
  );
}
