import { place } from "./stage.js";

// Turns something in the picture into a real button, usable by mouse, touch and keyboard.
export function hotspot(parent, { label, box, onUse, onAttention = () => {}, signal }) {
  const b = place(document.createElement("button"), box);
  b.type = "button"; b.className = "hotspot"; b.setAttribute("aria-label", label);
  const on = (type, f) => b.addEventListener(type, f, { signal });
  on("click", (e) => onUse(b, e));
  on("pointerenter", (e) => { if (e.pointerType !== "touch") onAttention(true); });
  on("pointerleave", () => { if (document.activeElement !== b) onAttention(false); });
  on("focus", () => onAttention(true));
  on("blur", () => onAttention(false));
  parent.append(b);
  return b;
}
