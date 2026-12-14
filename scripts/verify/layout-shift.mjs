/**
 * Checks the home page's scroll stage: one video that is cropped, trimmed, captioned and shrunk as the visitor scrolls.
 *
 * Scrolls through the stage in small steps, down and back up, then presses each step's button. At every stop it looks
 * for text on top of other text, text outside the window and sideways scrolling, and it keeps the browser's own
 * layout-shift score for the whole run, page load included.
 *
 *   node scripts/verify/layout-shift.mjs <base-url> [desktop|mobile]
 *
 * Exits non-zero if any check fails.
 */
import puppeteer from "puppeteer-core";

const BASE = process.argv[2] || "http://localhost:5174";
const device = process.argv[3] || "desktop";
// Google calls 0.1 good for a whole visit.
const CLS_LIMIT = 0.05;
const STEPS = ["Crop it", "Trim it", "Caption it", "Shrink it"];
const SIZES =
  device === "mobile"
    ? [[390, 844], [390, 664], [375, 553], [320, 568], [360, 640]].map(([width, height]) => ({ width, height, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }))
    : [[1280, 900], [1280, 640], [1000, 700], [1890, 910]].map(([width, height]) => ({ width, height }));

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: process.env.CI ? ["--no-sandbox"] : [],
  protocolTimeout: 300_000,
});
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Runs in the page: every problem with the text on screen right now. */
const look = () => {
  const stage = document.querySelector(".ride");
  const seen = (element) => {
    let opacity = 1;
    for (let node = element; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
    return opacity > 0.25 && getComputedStyle(element).visibility !== "hidden" && element.getClientRects().length > 0;
  };
  const texts = [...stage.querySelectorAll("h1, p, strong, button, a, .ride-strip span")]
    .filter((element) => element.innerText?.trim() && !element.closest(".ride-crop") && !element.matches(".ride-strip p") && seen(element))
    .map((element) => ({ name: element.innerText.trim().slice(0, 24), box: element.getBoundingClientRect() }))
    .filter(({ box }) => box.bottom > 0 && box.top < innerHeight);
  const problems = [];
  texts.forEach(({ name, box }, index) => {
    if (box.left < -1 || box.right > innerWidth + 1) problems.push(`"${name}" runs off the side`);
    for (const other of texts.slice(index + 1)) {
      const across = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left);
      const down = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top);
      if (across > 3 && down > 3) problems.push(`"${name}" overlaps "${other.name}"`);
    }
  });
  if (document.documentElement.scrollWidth > innerWidth) problems.push("the page scrolls sideways");
  if (stage.querySelector(".ride-pin").scrollLeft) problems.push("the stage is shifted sideways");
  return { step: Number(stage.dataset.step), problems };
};

let failed = 0;
for (const viewport of SIZES) {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  const problems = new Set();
  page.on("pageerror", (error) => problems.add(`page error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.add(`console: ${message.text().slice(0, 120)}`);
  });
  await page.evaluateOnNewDocument(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await wait(1200);

  const length = await page.evaluate(() => {
    const stage = document.querySelector(".ride[data-live]");
    return stage ? stage.offsetHeight - stage.querySelector(".ride-pin").offsetHeight : 0;
  });
  if (length < viewport.height) problems.add("the scroll stage did not start");

  const reached = new Set();
  const stops = Array.from({ length: 41 }, (_, index) => Math.round((length * index) / 40));
  for (const top of [...stops, ...stops.toReversed().filter((_, index) => index % 4 === 0)]) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
    await wait(60);
    // Moving on to the next step fades for a moment, so a problem counts only if it is still there afterwards.
    let state = await page.evaluate(look);
    if (state.problems.length) {
      await wait(600);
      state = await page.evaluate(look);
    }
    reached.add(state.step);
    for (const problem of state.problems) problems.add(`${problem} (${Math.round((top / length) * 100)}% down)`);
  }
  if (reached.size !== 5) problems.add(`only ${reached.size} of 5 states were reached`);

  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), length * 0.3);
  await wait(500);
  for (const [index, name] of STEPS.entries()) {
    await page.evaluate((label) => [...document.querySelectorAll(".ride-steps button")].find((button) => button.innerText.trim() === label)?.click(), name);
    await wait(1600);
    const state = await page.evaluate(look);
    if (state.step !== index) problems.add(`pressing "${name}" opened step ${state.step + 1}`);
    for (const problem of state.problems) problems.add(`${problem} (after pressing "${name}")`);
  }

  const cls = await page.evaluate(() => window.__cls);
  if (cls >= CLS_LIMIT) problems.add(`layout-shift score ${cls.toFixed(4)} is not under ${CLS_LIMIT}`);
  console.log(`${problems.size ? "FAIL" : "PASS"}  ${viewport.width} x ${viewport.height}  layout shift ${cls.toFixed(4)}`);
  for (const problem of [...problems].slice(0, 8)) console.log(`      ${problem}`);
  if (problems.size) failed += 1;
  await page.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
