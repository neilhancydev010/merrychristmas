// Shared timing, and the camera. Values are explained in MOTION_SYSTEM.md.
const { gsap } = globalThis;

export const DUR = { tap: 0.18, quick: 0.35, base: 0.7, slow: 1.2, scene: 1.8 };
export const EASE = { enter: "power3.out", exit: "power2.in", move: "power2.inOut", settle: "back.out(1.4)", sway: "sine.inOut" };

const calm = matchMedia("(prefers-reduced-motion: reduce)");
export const reduced = () => calm.matches;

// Paper sheets slide up into the box, back to front.
export function raise(stage, tl = gsap.timeline()) {
  if (reduced()) return tl.from(stage.el, { autoAlpha: 0, duration: 0.2 }, 0);
  const u = stage.unit(), sheets = stage.planes.filter((p) => p.depth > 0.1), groups = [...new Set(sheets.map((p) => p.group ?? p.name))];
  for (const p of sheets) tl.from(p.el, { y: 420 * u * p.depth + 60 * u, autoAlpha: 0, duration: 0.9, ease: EASE.enter }, 0.1 + (groups.indexOf(p.group ?? p.name) / groups.length) * 0.8);
  return tl;
}

// The camera moves into one scene and out into the next. Near sheets pass faster than far ones.
export function travel({ from, to, snow, soft = false }) {
  const tl = gsap.timeline();
  if (!from) return tl.set(to.root, { autoAlpha: 1 });
  if (reduced()) return tl.fromTo(to.root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
  if (soft) return tl.fromTo(to.root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9, ease: "sine.inOut" }); // the same picture, so only the words change
  tl.addLabel("forward", 0);
  for (const p of from.scene.stage?.planes ?? []) tl.to(p.el, { scale: 1 + p.depth * 5, duration: DUR.scene, ease: "power2.in" }, "forward");
  if (snow) tl.to(snow, { speed: 5, duration: 1, ease: EASE.exit }, "forward").to(snow, { speed: 1, duration: 1.4, ease: EASE.enter }, "forward+=1.1");
  tl.fromTo(to.root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "sine.inOut" }, "forward+=1.2");
  const u = to.scene.stage?.unit() ?? 1;
  for (const p of to.scene.stage?.planes ?? []) if (p.depth > 0.1) tl.from(p.el, { y: 160 * u * p.depth, duration: 1.3, ease: EASE.enter }, "forward+=1.2");
  return tl;
}
