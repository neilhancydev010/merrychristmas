import { loadAll } from "./loader.js";
const { gsap } = globalThis;

// The world is 2000 by 1000 units. CSS turns units into pixels, so nothing is recalculated on resize.
export const FOCUS_Y = 560;
const narrow = matchMedia("(max-aspect-ratio: 62/100)");
const pick = (piece) => piece.both ?? (narrow.matches ? piece.phone : piece.wide);
const pictures = (art) => art.filter((p) => pick(p)); // an actor, such as the fox, brings its own

export const artwork = (art, base) => ({ art, url: (file) => new URL(file, base).href });
export const preload = ({ art, url }) => loadAll(pictures(art).map((p) => url(pick(p).file)));

export function place(el, [x, y, w, h], fromY = 0) {
  for (const [k, v] of Object.entries({ x, y: y - fromY, w, h })) el.style.setProperty(`--${k}`, v);
  return el;
}

export function createStage(root, { art, url }, signal) {
  const el = document.createElement("div");
  el.className = "world";
  el.setAttribute("aria-hidden", "true");
  const planes = art.map((piece) => {
    const plane = document.createElement("div"), body = document.createElement("div"), img = new Image();
    plane.className = "plane"; body.className = "plane-body"; plane.dataset.piece = piece.name;
    const lights = (piece.lights ?? []).map(([x, y, rx, ry, opacity]) => {
      const light = place(document.createElement("i"), [x - rx, y - ry, rx * 2, ry * 2], FOCUS_Y);
      light.className = "light"; light.style.opacity = opacity;
      return light;
    });
    img.alt = ""; img.draggable = false;
    if (piece.off) body.style.opacity = 0;
    const show = () => { if (!pick(piece)) return; const { file, box } = pick(piece); place(img, box, FOCUS_Y); img.src = url(file); };
    show();
    body.append(...lights); if (pick(piece)) body.append(img); plane.append(body); el.append(plane);
    return { ...piece, name: piece.name, depth: piece.depth, el: plane, body, img, lights, show };
  });
  root.append(el);

  // Turning a phone or widening a window can need the other set of pictures.
  narrow.addEventListener("change", async () => {
    try { await preload({ art, url }); } catch { return; }
    if (!signal.aborted) planes.forEach((p) => p.show());
  }, { signal });

  const movers = planes.filter((p) => p.depth).map((p) => ({ depth: p.depth, to: null, p }));
  return {
    el, planes,
    unit: () => el.getBoundingClientRect().height / 1000,
    plane: (name) => planes.find((p) => p.name === name),
    // x from -1 (left) to 1 (right)
    look(x) { for (const m of movers) (m.to ??= gsap.quickTo(m.p.body, "x", { duration: 0.9, ease: "power3.out" }))(-x * 24 * m.depth); },
    // A small light on top of a picture: a window or a bulb. It starts dark.
    lamp(plane, className, box, data = {}) {
      const el = place(document.createElement("i"), box, FOCUS_Y);
      el.className = className; el.style.opacity = 0; Object.assign(el.dataset, data);
      plane.body.append(el);
      return el;
    },
    // Looking around: near things move with the ground, the sky hardly at all.
    pan(units) { const u = el.getBoundingClientRect().height / 1000; for (const p of planes) gsap.set(p.el, { x: -units * Math.min(1, p.depth / 0.5) * u }); },
    still() { for (const m of movers) m.to?.tween.kill(); },
  };
}
