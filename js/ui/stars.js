import { hotspot } from "../interaction-manager.js";
import { reduced } from "../animation-manager.js";
const { gsap } = globalThis;

const TOTAL = 5, SHAPE = '<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0-16 4.4-5.4 15.6-4.6 7 2.7 9.7 13.6 0 7.6-9.7 13.6-7 2.7-15.6-4.6-4.4-5.4Z"/></svg>';

// Five small stars are hidden in the world. Found ones hang on a thread at the top of the screen.
export function createStars(el, discoveries) {
  const slots = Array.from({ length: TOTAL }, () => { const s = document.createElement("span"); s.innerHTML = SHAPE; return s; });
  const status = document.createElement("p"); status.setAttribute("role", "status"); status.className = "unseen";
  el.append(...slots, status);
  function refresh() { const n = discoveries.count("stars"); slots.forEach((s, i) => s.classList.toggle("found", i < n)); el.hidden = !n; }
  refresh();
  return {
    refresh,
    // Puts a star at a place in the scene. Does nothing when it was found before.
    hide(touch, id, [x, y], signal) {
      if (discoveries.has("stars", id)) return null;
      const b = hotspot(touch, { label: "A small star", box: [x - 26, y - 26, 52, 52], signal, onUse() {
        if (!discoveries.find("stars", id)) return;
        const from = b.getBoundingClientRect(), n = discoveries.count("stars"), slot = slots[n - 1];
        b.remove(); el.hidden = false;
        const land = () => { refresh(); status.textContent = `You found a star. ${n} of ${TOTAL}.`; };
        if (reduced()) return land();
        const to = slot.getBoundingClientRect(), flying = document.createElement("span");
        flying.className = "flying star"; flying.innerHTML = SHAPE; document.body.append(flying);
        gsap.timeline({ onComplete() { flying.remove(); land(); gsap.fromTo(slot, { scale: 1.7 }, { scale: 1, duration: 0.5, ease: "back.out(2)" }); } })
          .set(flying, { x: from.x + from.width / 2 - 11, y: from.y + from.height / 2 - 11 })
          .to(flying, { scale: 2, rotation: 72, duration: 0.35, ease: "back.out(2)" })
          .to(flying, { x: to.x, duration: 0.95, ease: "power1.inOut" }, "fly").to(flying, { y: to.y, scale: 1, rotation: 360, duration: 0.95, ease: "power2.in" }, "fly");
      } });
      b.classList.add("star"); b.innerHTML = SHAPE;
      return b;
    },
  };
}
