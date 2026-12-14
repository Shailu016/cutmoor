/** Where everything on the home page's scroll stage sits at a given scroll progress. Pure, so it can be tested. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ASPECT = 1.6; // the rendered landscape
const FOCUS = 0.655; // where the balloon hangs, as a share of the landscape's width
const PHONE = 900;

/** Under this height a phone shows only the heading and link of a step; horizon.css hides its sentence at the same height. */
const SHORT = 620;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** How far through [from, to] we are, eased at both ends. */
export const span = (value: number, from: number, to: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: Rect, b: Rect, t: number): Rect => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });

/** The landscape sized to cover a box, with the focus point as close to the box's centre as the picture allows. */
function cover(box: Rect, focus: number): Rect {
  const w = Math.max(box.w, box.h * ASPECT);
  const h = w / ASPECT;
  const x = Math.min(box.x, Math.max(box.x + box.w - w, box.x + box.w / 2 - w * focus));
  return { x, y: box.y + (box.h - h) / 2, w, h };
}

export function frameAt(p: number, vw: number, vh: number) {
  const phone = vw < PHONE;
  const full: Rect = { x: 0, y: 0, w: vw, h: vh };

  // Height of the screen on a phone: half the view, or less so the strip, its labels and the step text fit underneath.
  const room = Math.min(vh * 0.5, Math.max(150, vh - (vh <= SHORT ? 320 : 400)));

  // The editor screen, 16:9. On a phone it sits at the top; on a desktop it takes the right-hand side.
  const wideW = phone ? vw - 40 : Math.min(vw * 0.54, (vh - 250) * (16 / 9), 980);
  const right = Math.max(24, (vw - 1200) / 2);
  const wide: Rect = { x: phone ? 20 : vw - right - wideW, y: 0, w: wideW, h: wideW * (9 / 16) };
  wide.y = phone ? 88 + (room - wide.h) / 2 : (vh - wide.h) / 2 - 24;

  // The same screen after the crop, 9:16.
  const tallH = phone ? room : Math.min(vh - 230, 660);
  const tallW = tallH * (9 / 16);
  const tall: Rect = { x: wide.x + (wide.w - tallW) / 2, y: phone ? 84 : (vh - tallH) / 2 - 24, w: tallW, h: tallH };

  const open = span(p, 0.02, 0.19);
  const select = span(p, 0.21, 0.29);
  const zoom = span(p, 0.3, 0.38);

  const wideScene = cover(wide, 0.5);
  // The crop window on the wide picture: full height, centred on the balloon.
  const cropW = wide.h * (9 / 16);
  const target: Rect = { x: wideScene.x + wideScene.w * FOCUS - cropW / 2, y: wide.y, w: cropW, h: wide.h };
  const tallScale = tall.h / wide.h;
  const tallScene: Rect = {
    x: tall.x - (target.x - wideScene.x) * tallScale,
    y: tall.y - (target.y - wideScene.y) * tallScale,
    w: wideScene.w * tallScale,
    h: wideScene.h * tallScale,
  };

  const start = cover(full, phone ? FOCUS : 0.5);
  const scene = between(between(start, wideScene, open), tallScene, zoom);
  const crop = between(between(open < 1 ? between(full, wide, open) : wide, target, select), tall, zoom);
  const clip = between(between(full, wide, open), crop, zoom > 0 ? 1 : 0);
  // While the crop is being chosen the picture outside it stays visible, dimmed; then the screen closes onto it.
  const closing = span(p, 0.29, 0.32);
  const shown = zoom > 0 || closing > 0 ? between(between(wide, tallScene, 0), crop, closing) : clip;

  const trim = span(p, 0.42, 0.53);
  const shrink = span(p, 0.77, 0.89);
  const stripW = phone ? vw - 40 : wide.w;
  const stripY = phone ? 84 + room + 16 : Math.max(wide.y + wide.h, tall.y + tall.h) + 20;

  return {
    scene: { ...scene, w: start.w, h: start.h, scale: scene.w / start.w },
    clip: shown,
    crop,
    radius: lerp(0, 14, open),
    strip: { x: phone ? 20 : wide.x, y: stripY, w: stripW, h: 48 },
    intro: span(p, 0.01, 0.1),
    cropping: select,
    trim,
    shrink,
    words: p < 0.6 ? 0 : Math.min(4, 1 + Math.floor((p - 0.6) / 0.032)),
    step: p < 0.17 ? -1 : p < 0.4 ? 0 : p < 0.57 ? 1 : p < 0.75 ? 2 : 3,
    seconds: lerp(24, 9, trim),
    megabytes: lerp(84, 31.5, trim) - shrink * 15.5,
  };
}
