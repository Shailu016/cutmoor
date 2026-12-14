import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { Link } from "../Link";
import { openSearch } from "../SearchDialog";
import { TOOLS } from "../../lib/tools";
import { frameAt, type Rect } from "../../lib/scroll-stage";

const art = `${import.meta.env.BASE_URL}scene/`;

const PHONE = "(max-width: 760px)";
const NOTHING = "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=";

/** One plane of the landscape. A phone gets the whole landscape as one small picture in the first plane and nothing in the others. */
function Plane({ name, depth, first = false }: { name: string; depth: string; first?: boolean }) {
  return (
    <picture className="plane" data-depth={depth}>
      <source media={PHONE} srcSet={first ? `${art}phone.webp` : NOTHING} />
      <img src={`${art}${name}.webp`} width={2000} height={1250} alt="" decoding="async" fetchPriority={first ? "high" : "auto"} />
    </picture>
  );
}

const STEPS = [
  { title: "Crop it", text: "Go from wide to 9:16 and keep the subject in frame.", to: "/tools/resize", link: "Crop & resize" },
  { title: "Trim it", text: "Drag the ends in. Everything outside them is gone.", to: "/tools/trim", link: "Trim video" },
  { title: "Caption it", text: "Word-timed captions, made on your device.", to: "/tools/auto-captions", link: "Add captions" },
  { title: "Shrink it", text: "Name a size. The encoder works out the rest.", to: "/tools/compress", link: "Compress a video" },
];

/** Scroll progress at which each step is fully on screen. */
const STOPS = [0.37, 0.55, 0.74, 0.93];

const CAPTION = ["Edited", "here.", "Uploaded", "nowhere."];

const place = (el: HTMLElement | null, rect: Rect) => {
  if (!el) return;
  el.style.transform = `translate(${rect.x}px, ${rect.y}px)`;
  el.style.width = `${rect.w}px`;
  el.style.height = `${rect.h}px`;
};

/**
 * The home page opening: a landscape that scrolling edits, one real job at a time. Crop, trim, caption, compress.
 * Without scripts, or when the visitor prefers less motion, it is a still picture with the four jobs listed below it.
 */
export function ScrollStage() {
  const stage = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const clip = useRef<HTMLDivElement>(null);
  const crop = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const size = useRef<HTMLSpanElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const bigSize = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const root = stage.current;
    if (!root || typeof window.matchMedia !== "function") return;
    // A phone held sideways is too low for the stage, so it gets the same still version as a visitor who prefers less motion.
    const still = window.matchMedia("(prefers-reduced-motion: reduce), (orientation: landscape) and (max-height: 480px)");
    let queued = 0;

    const draw = () => {
      queued = 0;
      const box = root.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = root.firstElementChild?.clientHeight || window.innerHeight;
      if (box.bottom < -50) return;
      // The opening text is as tall as the screen with the browser's bars showing. Under this height a phone drops the sentence of a step.
      root.toggleAttribute("data-short", (intro.current?.clientHeight ?? vh) <= 620);
      const progress = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - vh)));
      const f = frameAt(progress, vw, vh);
      if (clip.current) {
        const { x, y, w, h } = f.clip;
        clip.current.style.clipPath = `inset(${y}px ${vw - x - w}px ${vh - y - h}px ${x}px round ${f.radius}px)`;
      }
      if (scene.current) {
        scene.current.style.transform = `translate(${f.scene.x}px, ${f.scene.y}px) scale(${f.scene.scale})`;
        scene.current.style.width = `${f.scene.w}px`;
        scene.current.style.height = `${f.scene.h}px`;
      }
      place(crop.current, f.crop);
      place(strip.current, f.strip);
      root.style.setProperty("--intro", String(f.intro));
      root.style.setProperty("--drift", String(progress));
      root.style.setProperty("--crop", String(f.cropping));
      root.style.setProperty("--corners", String(f.corners));
      root.style.setProperty("--rise", String(f.rise));
      root.style.setProperty("--climb", String(f.climb));
      root.style.setProperty("--trim", String(f.trim));
      root.style.setProperty("--cut", String(f.shrink));
      root.dataset.step = String(f.step);
      root.dataset.words = String(f.words);
      const megabytes = `${f.megabytes.toFixed(1)} MB`;
      if (size.current) size.current.textContent = megabytes;
      if (bigSize.current) bigSize.current.textContent = megabytes;
      if (time.current) time.current.textContent = `0:${f.seconds.toFixed(1).padStart(4, "0")}`;
    };
    const queue = () => {
      if (!queued) queued = requestAnimationFrame(draw);
    };
    const stop = () => {
      cancelAnimationFrame(queued);
      queued = 0;
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      delete root.dataset.live;
      root.dataset.step = "-1";
      root.removeAttribute("style");
      clip.current?.removeAttribute("style");
      scene.current?.removeAttribute("style");
      setLive(false);
    };
    const start = () => {
      stop();
      if (still.matches) return;
      root.dataset.live = "";
      setLive(true);
      draw();
      window.addEventListener("scroll", queue, { passive: true });
      window.addEventListener("resize", queue);
    };
    start();
    still.addEventListener?.("change", start);
    return () => {
      still.removeEventListener?.("change", start);
      stop();
    };
  }, []);

  const jump = (index: number) => {
    const root = stage.current;
    if (!root) return;
    const view = root.firstElementChild?.clientHeight || window.innerHeight;
    const top = root.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + STOPS[index] * (root.offsetHeight - view), behavior: "smooth" });
  };

  return (
    <section className="ride" ref={stage} data-scene="" data-step="-1">
      <div className="ride-pin">
        <div className="ride-clip" ref={clip}>
          <div className="ride-scene" ref={scene}>
            <Plane name="sky" depth="0" first />
            <Plane name="far" depth="1" />
            <Plane name="mid" depth="2" />
            <picture>
              <source media={PHONE} srcSet={`${art}balloon-m.webp`} />
              <img className="balloon" src={`${art}balloon.webp`} width={376} height={550} alt="" decoding="async" />
            </picture>
            <Plane name="near0" depth="3" />
            <Plane name="near1" depth="4" />
          </div>
          <div className="ride-crop" ref={crop} aria-hidden="true">
            <p className="ride-caption">
              {CAPTION.map((word) => (
                <span key={word}>{word} </span>
              ))}
            </p>
          </div>
        </div>

        <div className="ride-intro" ref={intro}>
          <h1>
            Edit video &amp; photos. <span>Never upload a thing.</span>
          </h1>
          <div className="ride-lede">
            <p>{TOOLS.length} free tools that run inside this tab. No sign-up, no watermark, and your files never leave your device.</p>
            <div className="ride-actions">
              <a className="button button-primary button-lg" href="#start">
                Choose a file
              </a>
              <button type="button" className="button button-lg button-glass" onClick={openSearch}>
                Search {TOOLS.length} tools
              </button>
            </div>
          </div>
          <p className="ride-hint" aria-hidden="true">
            Scroll to edit this picture <ArrowDown size={14} />
          </p>
        </div>

        <div className="ride-strip" ref={strip} aria-hidden="true">
          <div className="strip-film" />
          <div className="strip-keep" />
          <p>
            <span ref={time}>0:24.0</span>
            <span ref={size}>84.0 MB</span>
            <span>Sent: 0 bytes</span>
          </p>
        </div>

        <p className="ride-size" aria-hidden="true">
          <b ref={bigSize}>84.0 MB</b> <span>from 84.0 MB</span>
        </p>

        <div className="ride-steps">
          <p className="ride-journey">One video, four edits</p>
          <ol>
            {STEPS.map((step, index) => (
              <li key={step.title} data-index={index}>
                <h2>
                  {live ? (
                    <button type="button" onClick={() => jump(index)}>
                      {step.title} <Check size={20} aria-hidden="true" />
                    </button>
                  ) : (
                    step.title
                  )}
                </h2>
                <div className="ride-detail">
                  <strong aria-hidden="true">{step.title}</strong>
                  <p>{step.text}</p>
                  <Link to={step.to}>
                    {step.link} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
