import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Link, NavLink } from "./Link";
import { ArrowRight, Menu, X } from "lucide-react";
import { canServeAds } from "../lib/ad-free";
import { takeTransitionFlag } from "../lib/motion";
import { AdSlot } from "./AdSlot";
import { MobileToolList } from "./MobileToolList";
import { SearchDialog } from "./SearchDialog";
import { ToolIcon } from "./ToolIcon";
import { kindLabel, TOOL_CATEGORIES, toolsInCategory, VIDEO_TOOLS } from "../lib/tools";

const FOOTER = [
  {
    title: "Video tools",
    links: [
      { to: "/tools/compress", label: "Compress video" },
      { to: "/tools/resize", label: "Crop to 9:16" },
      { to: "/tools/trim", label: "Trim video" },
      { to: "/tools/convert", label: "Convert video" },
      { to: "/tools/audio", label: "Extract audio" },
      { to: "/tools/merge-videos", label: "Merge videos" },
      { to: "/tools/gif-to-mp4", label: "GIF to MP4" },
      { to: "/tools/mute-video", label: "Mute video" },
      { to: "/tools/auto-captions", label: "Add captions" },
    ],
  },
  {
    title: "Image tools",
    links: [
      { to: "/tools/compress-image", label: "Compress image" },
      { to: "/tools/resize-image", label: "Resize image" },
      { to: "/tools/photo-signature-resizer", label: "Photo and signature for forms" },
      { to: "/tools/convert-image", label: "Convert image" },
      { to: "/tools/heic-to-jpg", label: "HEIC to JPG" },
      { to: "/tools/crop-image", label: "Crop image" },
      { to: "/tools/convert-image/?from=webp&to=jpg", label: "WebP to JPG" },
      { to: "/tools/remove-photo-metadata", label: "Remove photo metadata" },
      { to: "/tools/blur-image", label: "Blur part of an image" },
    ],
  },
  {
    title: "Learn",
    links: [
      { to: "/guides", label: "Guides" },
      { to: "/benchmarks", label: "Benchmarks & methodology" },
      { to: "/guides/compress-video-for-whatsapp", label: "WhatsApp limits" },
      { to: "/guides/social-media-image-sizes", label: "Image sizes" },
      { to: "/guides/sample-files", label: "Sample files" },
      { to: "/editorial", label: "Editorial policy" },
      { to: "/changelog", label: "Changelog" },
    ],
  },
  {
    title: "Site",
    links: [
      { to: "/tools", label: "All tools" },
      { to: "/about", label: "About" },
      { to: "/contact", label: "Contact" },
      { to: "/privacy", label: "Privacy" },
      { to: "/terms", label: "Terms" },
      { to: "/licences", label: "Licences" },
    ],
  },
];

/* The footer ad wrapper adds bottom padding, so only render it when ads can load (or in dev, for the placeholder). */
const SHOW_FOOTER_AD =
  (Boolean(String(import.meta.env.VITE_ADSENSE_CLIENT ?? "").trim()) && Boolean(import.meta.env.VITE_ADSENSE_SLOT_FOOTER)) ||
  import.meta.env.DEV;

const art = `${import.meta.env.BASE_URL}scene/`;

function Logo() {
  return (
    <Link className="logo" to="/" aria-label="Cutmoor home">
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="30" height="30">
          <rect width="64" height="64" rx="16" fill="#0b5f6e" />
          <path
            d="M42.6 21.4A15 15 0 1 0 42.6 42.6"
            fill="none"
            stroke="#ffffff"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <circle cx="45.5" cy="32" r="4.6" fill="#ff8a5c" />
        </svg>
      </span>
      <span className="logo-word">Cutmoor</span>
    </Link>
  );
}

function ToolLink({ tool }: { tool: (typeof VIDEO_TOOLS)[number] }) {
  return (
    <Link className="nav-dropdown-link" to={`/tools/${tool.slug}`}>
      <span className="nav-ico" aria-hidden="true">
        <ToolIcon icon={tool.icon} size={14} />
      </span>
      <span>{tool.name}</span>
    </Link>
  );
}

export function SiteLayout() {
  const location = useLocation();
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toolsButtonRef = useRef<HTMLButtonElement>(null);
  const toolsPanelRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileNavRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const toolsActive = location.pathname.startsWith("/tools");
  const adServing = canServeAds(location.pathname);
  const adServingRef = useRef(adServing);

  useEffect(() => {
    // Back/forward navigation can cross the ad-policy boundary without our Link component. Auto ads cannot be
    // unloaded by React, so use a document load to guarantee the suppressed page stays ad-free.
    if (adServingRef.current !== adServing) {
      adServingRef.current = adServing;
      window.location.assign(`${location.pathname}${location.search}${location.hash}`);
    }
  }, [adServing, location.pathname, location.search, location.hash]);

  useEffect(() => {
    // The first paint is prerendered, so the entrance animation only runs on
    // client-side navigation. That keeps the first view instant.
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // A link click already animated this change inside a view transition; do not animate it twice.
    if (takeTransitionFlag()) return;
    document.documentElement.classList.add("page-anim");
    const timer = window.setTimeout(() => document.documentElement.classList.remove("page-anim"), 320);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  useEffect(() => {
    setToolsOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  // The header is see-through while a landscape is behind it, and solid once the page has scrolled past.
  useEffect(() => {
    const scene = document.querySelector("[data-scene]");
    const root = document.documentElement;
    const check = () => {
      // The home page's picture stays pinned under the header; anywhere else the page text would scroll beneath it.
      const past = !scene || (scene.hasAttribute("data-live") ? scene.getBoundingClientRect().bottom < 64 : window.scrollY > 12);
      root.toggleAttribute("data-past-scene", past);
    };
    check();
    if (!scene) return;
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [location.pathname]);

  useEffect(() => {
    if (!toolsOpen && !mobileOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        toolsPanelRef.current?.contains(target) ||
        toolsButtonRef.current?.contains(target) ||
        mobileNavRef.current?.contains(target) ||
        menuButtonRef.current?.contains(target)
      ) {
        return;
      }
      setToolsOpen(false);
      setMobileOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (toolsOpen) {
        setToolsOpen(false);
        toolsButtonRef.current?.focus();
      }
      if (mobileOpen) {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [toolsOpen, mobileOpen]);

  useEffect(() => {
    if (mobileOpen) menuButtonRef.current?.focus();
  }, [mobileOpen]);

  useEffect(() => {
    if (location.hash) {
      let id = "";
      try {
        id = decodeURIComponent(location.hash.slice(1));
      } catch {
        id = location.hash.slice(1);
      }
      const target = id ? document.getElementById(id) : null;
      if (target) {
        target.scrollIntoView({ block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname, location.hash, location.key]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="shell header-inner">
          <Logo />

          <nav className="desktop-nav" aria-label="Primary">
            <div className="nav-dropdown">
              <button
                ref={toolsButtonRef}
                type="button"
                className={toolsActive ? "nav-link active" : "nav-link"}
                aria-expanded={toolsOpen}
                aria-controls={toolsOpen ? "tools-menu" : undefined}
                onClick={() => setToolsOpen((value) => !value)}
              >
                Tools
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              {toolsOpen && (
                <div className="nav-dropdown-panel" id="tools-menu" ref={toolsPanelRef}>
                  {TOOL_CATEGORIES.map((category, index) => (
                    <div key={category.id} data-tone={index}>
                      <div className="nav-dropdown-title">
                        {kindLabel(category.kind)} · {category.label}
                      </div>
                      {toolsInCategory(category).map((tool) => (
                        <ToolLink key={tool.slug} tool={tool} />
                      ))}
                    </div>
                  ))}
                  <Link className="nav-dropdown-all" to="/tools">
                    See all tools <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </div>
            <NavLink
              to="/guides"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              Guides
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              About
            </NavLink>
          </nav>

          <div className="header-actions">
            <SearchDialog />
            <button
              ref={menuButtonRef}
              className="menu-button"
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls={mobileOpen ? "mobile-menu" : undefined}
              onClick={() => setMobileOpen((value) => !value)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="mobile-nav" id="mobile-menu" aria-label="Mobile" ref={mobileNavRef}>
            <MobileToolList />
            <div className="mobile-nav-group">
              <div className="mobile-nav-title">Explore</div>
              <NavLink to="/tools" className="mobile-link">
                All tools
              </NavLink>
              <NavLink to="/guides" className="mobile-link">
                Guides
              </NavLink>
              <NavLink to="/about" className="mobile-link">
                About
              </NavLink>
            </div>
            <Link className="mobile-link mobile-cta" to="/tools">
              Open the toolkit
            </Link>
          </nav>
        )}
      </header>

      <main id="main">
        <Outlet />
      </main>

      {SHOW_FOOTER_AD && canServeAds(location.pathname) && (
        <div className="shell footer-ad">
          <AdSlot slot={import.meta.env.VITE_ADSENSE_SLOT_FOOTER} />
        </div>
      )}

      <div className="dusk" aria-hidden="true">
        <img src={`${art}dusk.webp`} width={1800} height={975} alt="" loading="lazy" decoding="async" />
        <span>Cutmoor</span>
        <img src={`${art}dusk-near.webp`} width={1800} height={975} alt="" loading="lazy" decoding="async" />
      </div>
      <footer className="site-footer">
        <div className="shell footer-grid">
          <div className="footer-brand">
            <Logo />
            <p>
              <strong>Cut more. Upload less.</strong> The browser media toolkit for video and images. Your files stay on
              your device — no upload, no account, no watermark.
            </p>
          </div>
          {FOOTER.map((column) => (
            <div key={column.title} className="footer-column">
              <h3>{column.title}</h3>
              {column.links.map((link) => (
                <Link key={link.to + link.label} to={link.to}>
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="shell footer-bottom">
          <div className="footer-copy">
            <span>© 2026 Cutmoor. Free to use — no account, no upload.</span>
            <span className="footer-maker">
              Also by the maker: <a href="https://popuploom.com">PopupLoom</a>, a free popup builder, and{" "}
              <a href="https://takehomesums.pages.dev/">Take Home Sums</a>, take-home pay calculators.
            </span>
          </div>
          <div className="footer-legal">
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/cookies">Cookies</Link>
          </div>
        </div>
      </footer>

    </>
  );
}
