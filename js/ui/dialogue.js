import { reduced } from "../animation-manager.js";
const { gsap } = globalThis;

// The words of a scene: one heading, then whole lines that fade in. Never letter by letter.
export function createDialogue(root, title) {
  const el = document.createElement("div"), heading = document.createElement("h1"), body = document.createElement("div");
  el.className = "say"; heading.textContent = title; heading.tabIndex = -1;
  body.setAttribute("aria-live", "polite");
  el.append(heading, body); root.append(el);
  gsap.set(el, { autoAlpha: 0 }); // hidden until the scene has arrived

  // Lines fade by opacity alone: a hidden button could not take keyboard focus.
  return {
    el, heading,
    // quiet: only the lines are seen; the heading stays for screen readers.
    say(lines, { button, onButton, signal, quiet = false } = {}) {
      const hadFocus = el.contains(document.activeElement) && document.activeElement.matches(".button");
      el.classList.toggle("quiet", quiet); el.querySelector(".button")?.remove();
      const parts = lines.map((line) => Object.assign(document.createElement("p"), { textContent: line }));
      body.replaceChildren(...parts);
      let b;
      if (button) {
        b = Object.assign(document.createElement("button"), { type: "button", className: "button", textContent: button });
        b.addEventListener("click", () => onButton(b), { signal });
        el.append(b); parts.push(b);
        if (hadFocus) b.focus({ preventScroll: true });
      }
      return gsap.timeline().to(el, { autoAlpha: 1, duration: reduced() ? 0.1 : 0.6 }).fromTo(parts, { opacity: 0, y: reduced() ? 0 : 8 }, { opacity: 1, y: 0, duration: reduced() ? 0.2 : 0.7, stagger: reduced() ? 0 : 0.8, ease: "power2.out" }, reduced() ? 0 : "<0.25");
    },
  };
}
