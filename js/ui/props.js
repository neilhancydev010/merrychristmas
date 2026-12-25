import art from "../../assets/images/props/art.js";
import { artwork, preload } from "../stage.js";
import { globeSnow } from "../fx/globe-snow.js";
import { reduced } from "../animation-manager.js";
const { gsap } = globalThis;

const picture = artwork(art, new URL("../../assets/images/props/", import.meta.url));
export const loadProps = () => preload(picture);
export const prop = (name) => Object.assign(new Image(), { src: picture.url(`${name}.webp`), alt: "", draggable: false });
export const line = (text, className = "") => Object.assign(document.createElement("p"), { textContent: text, className });

// Small paper sparks that fly out from the middle of a held thing.
export function scatter(parent, n = 16) {
  if (reduced()) return;
  const bits = Array.from({ length: n }, () => parent.appendChild(Object.assign(document.createElement("i"), { className: "spark" })));
  gsap.fromTo(bits, { x: 0, y: 0, scale: 0.4, opacity: 1 }, { x: (i) => Math.cos((i / n) * 6.28) * (110 + (i % 3) * 34), y: (i) => Math.sin((i / n) * 6.28) * (110 + (i % 4) * 26), scale: 1, opacity: 0, rotation: 120, duration: 1.5, ease: "power3.out", stagger: 0.012 });
}

// A snow globe held up close. With a photo it shows the photo; without, the little village.
export function heldGlobe(stage, { photo, alt, title, text, date }) {
  const globe = document.createElement("div"), glass = prop("globe"), flakes = Object.assign(document.createElement("canvas"), { width: 480, height: 480 });
  globe.className = "globe"; globe.append(glass);
  if (photo) { globe.classList.add("has-photo"); globe.append(Object.assign(new Image(), { className: "memory", src: photo, alt })); }
  globe.append(flakes);
  const again = Object.assign(document.createElement("button"), { type: "button", className: "button quiet-button shake", textContent: "Shake it" });
  stage.append(globe);
  if (title) stage.append(line(title, "title"));
  if (text) stage.append(line(text));
  if (date) stage.append(line(date, "date"));
  stage.append(again);
  const snow = globeSnow(flakes, { reduced });
  const shake = () => { snow.shake(); if (!reduced()) gsap.fromTo(globe, { rotation: 0, x: 0 }, { keyframes: { rotation: [0, -9, 8, -7, 5, -2, 0], x: [0, -10, 9, -7, 5, -2, 0] }, duration: 0.9, ease: "none", overwrite: true }); };
  again.addEventListener("click", shake);
  if (!reduced()) gsap.from(globe, { scale: 0.4, y: 90, duration: 0.7, ease: "back.out(1.3)", onComplete: shake }); else snow.shake();
  return snow.stop;
}
