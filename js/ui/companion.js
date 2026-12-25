import art from "../../assets/images/fox/art.js";
import { artwork, preload, place } from "../stage.js";
import { reduced } from "../animation-manager.js";
const { gsap } = globalThis;

const picture = artwork(art, new URL("../../assets/images/fox/", import.meta.url));
export const loadFox = () => preload(picture);

// The fox, in parts. Its origin is the ground between its front paws.
// Call inside the scene's motion context, so everything stops with the scene.
export function createFox(plane) {
  const [x, y, scale] = plane.actor, el = document.createElement("div"), part = {};
  el.className = "actor";
  place(el, [x, y, 0, 0], 560); el.style.setProperty("--k", scale);
  for (const p of art) {
    const img = new Image(), box = p.both.box;
    img.alt = ""; img.draggable = false; img.src = picture.url(p.both.file); place(img, box);
    part[p.name] = img; img.box = box; el.append(img);
  }
  plane.body.append(el);
  const pivot = (img, px, py) => `${((px - img.box[0]) / img.box[2]) * 100}% ${((py - img.box[1]) / img.box[3]) * 100}%`;
  const heads = ["head-open", "head-happy", "head-closed"].map((n) => part[n]);
  heads.forEach((h) => gsap.set(h, { transformOrigin: pivot(h, 0, -92), rotation: -6 }));
  gsap.set(part.tail, { transformOrigin: pivot(part.tail, 14, -16) });
  let busy = false;
  const face = (name) => heads.forEach((h) => gsap.set(h, { opacity: h === part[`head-${name}`] ? 1 : 0 }));
  face("open");

  return {
    el, x, y,
    // Blinks now and then, and breathes. One timeline, so one loop.
    live() {
      if (reduced()) return;
      gsap.timeline({ repeat: -1, repeatDelay: 2.6 })
        .to(part.tail, { rotation: 5, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0)
        .call(() => busy || face("closed"), null, 1.3).call(() => busy || face("open"), null, 1.43);
    },
    glance(angle) { if (!busy) gsap.to(heads, { rotation: angle, duration: 0.5, ease: "power2.out", overwrite: "auto" }); },
    // Tapped: tips its head the other way, looks delighted, wags, and settles.
    delight() {
      busy = true;
      const done = () => { busy = false; face("open"); };
      face("happy");
      if (reduced()) return gsap.timeline().call(done, null, 1.6);
      return gsap.timeline({ onComplete: done })
        .to(heads, { rotation: 12, duration: 0.35, ease: "back.out(1.6)", overwrite: "auto" }, 0)
        .to(part.tail, { rotation: 14, duration: 0.16, ease: "sine.inOut", yoyo: true, repeat: 5 }, 0.1)
        .to(heads, { rotation: -6, duration: 0.6, ease: "power2.inOut" }, 1.4);
    },
  };
}

// A short line on a paper tag. A new one replaces the last.
export function speak(root, { x, y }, text) {
  root.querySelector(".bubble")?.remove();
  const el = Object.assign(document.createElement("p"), { className: "bubble", textContent: text });
  el.setAttribute("role", "status");
  el.style.setProperty("--x", x); el.style.setProperty("--y", y);
  root.append(el);
  return gsap.timeline({ onComplete: () => el.remove() })
    .fromTo(el, { opacity: 0, y: reduced() ? 0 : 10, rotation: reduced() ? 0 : -3 }, { opacity: 1, y: 0, rotation: -1, duration: 0.35, ease: "back.out(1.5)" })
    .to(el, { opacity: 0, duration: 0.4 }, "+=3.4");
}
