import "@fontsource-variable/geist";
import "@fontsource-variable/mona-sans/wdth.css";
import "@fontsource/departure-mono/latin-400.css";
import "@fontsource/maple-mono/latin-400.css";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { hasGuideBody, loadGuideBody } from "./content/guide-content";
import { hasToolBody, loadToolBody } from "./content/tool-content";
import { hasPageText, loadPageText } from "./content/tool-pages";
import { installCaptionRuntime } from "./lib/captioning/runtime";
import "./styles.css";
import "./brand.css";
import "./captions.css";
import "./editing.css";
import "./motion.css";
import "./showcase.css";
import "./quality.css";
import "./horizon.css";
import { installSpotlight } from "./lib/motion";

// Registers the real captioning engine for the captions tool without importing the heavy runtime. Model files and
// inference sessions are loaded only after the visitor chooses a model and approves the download.
installCaptionRuntime();

const root = document.getElementById("root");
if (!root) throw new Error("App root was not found.");

const tree = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

const normalizeRoute = (value: string) => value.replace(/\/+$/, "") || "/";
const prerenderedRoute = root.dataset.route;

/**
 * Prerendered routes hydrate so their static copy is reused. Every other route
 * mounts fresh. The route marker prevents hydrating a page the host served from
 * an SPA fallback, which would be a mismatch.
 */
async function preloadBody<T>(load: () => Promise<T | undefined>): Promise<T | undefined> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(undefined), 8000);
    void load().then(
      (body) => {
        window.clearTimeout(timer);
        resolve(body);
      },
      () => {
        window.clearTimeout(timer);
        resolve(undefined);
      },
    );
  });
}

async function start(container: HTMLElement) {
  const prerendered =
    container.hasChildNodes() && prerenderedRoute && normalizeRoute(prerenderedRoute) === normalizeRoute(window.location.pathname);

  // Long-form content is a separate chunk. Load the current article before
  // hydrating, so the first client render is identical to the prerendered HTML.
  const guideSlug = /^\/guides\/([^/]+)\/?$/.exec(window.location.pathname)?.[1];
  const toolSlug = /^\/tools\/([^/]+)\/?$/.exec(window.location.pathname)?.[1];
  if (prerendered && guideSlug && hasGuideBody(guideSlug)) {
    const body = await preloadBody(() => loadGuideBody(guideSlug));
    if (!body) {
      createRoot(container).render(tree);
      return;
    }
  }
  if (prerendered && toolSlug && !hasPageText(toolSlug)) await preloadBody(() => loadPageText(toolSlug));
  if (prerendered && toolSlug && hasToolBody(toolSlug)) {
    const body = await preloadBody(() => loadToolBody(toolSlug));
    if (!body) {
      createRoot(container).render(tree);
      return;
    }
  }

  if (prerendered) hydrateRoot(container, tree);
  else createRoot(container).render(tree);
}

void start(root);
installSpotlight();
