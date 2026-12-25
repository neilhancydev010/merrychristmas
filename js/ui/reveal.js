import { reduced } from "../animation-manager.js";
const { gsap } = globalThis;

// Holds one gift or memory up close. A native dialog keeps focus inside, answers Escape,
// and returns focus to what was tapped.
export function reveal(root, { label, build, onClose, signal }) {
  const opener = document.activeElement, box = document.createElement("dialog"), stage = document.createElement("div");
  const close = Object.assign(document.createElement("button"), { type: "button", className: "button close", textContent: "Put it back" });
  box.setAttribute("aria-label", label); stage.className = "held"; box.append(stage, close); root.append(box);
  const motion = gsap.context(() => {});
  let leaving = false;
  function leave() {
    if (leaving) return;
    leaving = true;
    gsap.to(box, { opacity: 0, duration: reduced() ? 0.1 : 0.3, onComplete: finish });
  }
  function finish() { stop?.(); motion.revert(); if (box.open) box.close(); box.remove(); if (!signal.aborted) { opener?.focus?.({ preventScroll: true }); onClose(); } }
  close.addEventListener("click", leave);
  box.addEventListener("cancel", (e) => { e.preventDefault(); leave(); });
  box.addEventListener("click", (e) => { if (e.target === box) leave(); });
  signal.addEventListener("abort", () => { if (!leaving) { leaving = true; gsap.killTweensOf(box); } finish(); }, { once: true });
  box.showModal();
  let stop;
  gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  motion.add(() => { stop = build(stage); });
  close.focus({ preventScroll: true });
}
