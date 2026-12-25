import { reduced } from "../animation-manager.js";
const { gsap } = globalThis;

// Looking around a scene that is wider than the screen: swipe, arrow buttons or arrow keys.
// reach is how many units from the centre there is something to see.
export function createPan(root, stage, touch, { reach, step = 0, signal }) {
  const stride = step || 190, view = { x: 0 }, on = (t, type, f, o) => t.addEventListener(type, f, { signal, ...o });
  const limit = () => Math.max(0, reach - innerWidth / stage.unit() / 2);
  const draw = () => { stage.pan(view.x); touch.style.setProperty("--pan", view.x); root.style.setProperty("--pan", view.x); };
  const arrows = [["Look left", -1, "M14 5 7 12l7 7"], ["Look right", 1, "M10 5l7 7-7 7"]].map(([label, way, d]) => {
    const b = Object.assign(document.createElement("button"), { type: "button", className: `look ${way < 0 ? "left" : "right"}` });
    b.setAttribute("aria-label", label); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    on(b, "click", () => go(goal + way * stride)); b.way = way; root.append(b);
    return b;
  });
  let goal = 0, tween;
  function buttons() { const l = limit(); arrows.forEach((b) => { b.hidden = !l; b.classList.toggle("spent", goal * b.way >= l - 1); }); }
  function go(x, duration = 0.7) {
    const l = limit(); goal = Math.min(l, Math.max(-l, x)); tween?.kill();
    tween = gsap.to(view, { x: goal, duration: reduced() ? 0 : duration, ease: "power3.out", onUpdate: draw, onComplete: draw });
    buttons();
  }
  let down = null, dragged = false;
  on(root, "pointerdown", (e) => { dragged = false; down = limit() && e.isPrimary ? { x: e.clientX, from: view.x, id: e.pointerId } : null; });
  on(root, "pointermove", (e) => {
    if (!down || e.pointerId !== down.id) return;
    const moved = e.clientX - down.x;
    if (!dragged && Math.abs(moved) < 9) return;
    if (!dragged) { dragged = true; root.setPointerCapture?.(e.pointerId); }
    go(down.from - moved / stage.unit(), 0.15);
  });
  // With steps, letting go settles on the nearest one.
  const up = (e) => { if (down && dragged && step && limit() > step) { const moved = view.x - down.from, from = Math.round(down.from / step); go((Math.abs(moved) > 40 ? from + Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved) / step)) : from) * step, 0.5); } down = null; };
  on(root, "pointerup", up); on(root, "pointercancel", up);
  on(root, "click", (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, { capture: true });
  on(window, "keydown", (e) => { if (e.key === "ArrowLeft") go(goal - stride); if (e.key === "ArrowRight") go(goal + stride); });
  on(window, "resize", () => go(goal, 0));
  // Tabbing to something outside the frame brings it into view.
  on(touch, "focusin", (e) => { if (!e.target.matches(":focus-visible")) return; const x = +e.target.style.getPropertyValue("--x") + +e.target.style.getPropertyValue("--w") / 2, half = innerWidth / stage.unit() / 2; if (Math.abs(x - goal) > half * 0.7) go(x); });
  draw(); buttons();
  return { go, stop: () => tween?.kill() };
}
