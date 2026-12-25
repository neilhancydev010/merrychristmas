import { createStage } from "./stage.js";
import { createDialogue } from "./ui/dialogue.js";
import { hotspot } from "./interaction-manager.js";
import { reduced } from "./animation-manager.js";
const { gsap } = globalThis;

// What every scene starts with. Everything made through act() is undone when the scene leaves.
export function begin(root, picture, title) {
  const life = new AbortController(), { signal } = life, motion = gsap.context(() => {});
  const stage = createStage(root, picture, signal), talk = createDialogue(root, title);
  const touch = root.appendChild(Object.assign(document.createElement("div"), { className: "world touch" }));
  const act = (f) => { let r; if (!signal.aborted) motion.add(() => { r = f(); }); return r; };
  return {
    signal, stage, talk, touch, act,
    img: (name) => stage.plane(name).img,
    spot: (options) => hotspot(touch, { signal, ...options }),
    scene: ({ enter, destroy = () => {} }) => ({
      stage, heading: talk.heading,
      enter: () => act(enter),
      exit: () => act(() => gsap.timeline().to([talk.el, touch], { autoAlpha: 0, duration: reduced() ? 0.1 : 0.4, ease: "power2.in" })),
      destroy() { life.abort(); stage.still(); destroy(); motion.revert(); },
    }),
  };
}
