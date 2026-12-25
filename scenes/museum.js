import art from "../assets/images/scene-4/art.js";
import { artwork, preload } from "../js/stage.js";
import { begin } from "../js/scene-kit.js";
import { createFox, loadFox, speak } from "../js/ui/companion.js";
import { createPan } from "../js/ui/pan.js";
import { reveal } from "../js/ui/reveal.js";
import { line, loadProps, prop, scatter } from "../js/ui/props.js";
import { reduced } from "../js/animation-manager.js";
const { gsap } = globalThis;

const picture = artwork(art, new URL("../assets/images/scene-4/", import.meta.url));
export const load = () => Promise.all([preload(picture), loadFox(), loadProps()]);

const PLACES = { "little-things": -760, smiles: -380, curious: 0, comfort: 380, unrepeatable: 760 };
// Each exhibit arrives in its own way.
const ARRIVE = {
  "little-things": { y: -60, duration: 0.8, ease: "bounce.out" },
  smiles: { rotation: -14, transformOrigin: "50% 0%", duration: 1.6, ease: "elastic.out(1, .35)" },
  curious: { x: -120, rotation: -12, duration: 0.9, ease: "back.out(1.4)" },
  comfort: { y: 50, duration: 1.2, ease: "power2.out" },
  unrepeatable: { scale: 0, rotation: -180, duration: 1.4, ease: "back.out(1.2)" },
};

export function createScene(root, { content, discoveries, go, stars }) {
  const words = content.museum, { stage, talk, act, spot, signal, touch, scene } = begin(root, picture, words.title);
  const fox = act(() => createFox(stage.plane("fox")));
  const pan = act(() => createPan(root, stage, touch, { reach: 930, step: 380, signal }));

  for (const show of words.exhibitions) {
    const x = PLACES[show.id];
    const b = spot({ label: show.title, box: [x - 136, 392, 272, 400], onUse: () => {
      discoveries.find("exhibits", show.id);
      reveal(root, { label: show.title, signal, onClose() {}, build: (held) => exhibit(held, show) });
    }, onAttention: (up) => act(() => gsap.to(stage.plane(`ex-${show.id}`).img, { y: up && !reduced() ? -8 * stage.unit() : 0, duration: 0.3, overwrite: "auto" })) });
    const plaque = line(show.title, "plaque"); plaque.setAttribute("aria-hidden", "true"); b.append(plaque);
  }

  function exhibit(held, { id, title, text, items }) {
    const thing = prop(id); thing.className = "exhibit";
    const holder = document.createElement("div"); holder.className = "exhibit-holder"; holder.append(thing);
    held.append(holder, line(title, "title"), line(text));
    if (items.length) {
      const wall = document.createElement("div"); wall.className = "items";
      for (const item of items) {
        const card = document.createElement("figure");
        if (item.photo) card.append(Object.assign(new Image(), { src: item.photo, alt: item.alt ?? "" }));
        if (item.text) card.append(Object.assign(document.createElement("figcaption"), { textContent: item.text }));
        wall.append(card);
      }
      held.append(wall);
    }
    if (reduced()) return;
    gsap.from(thing, { opacity: 0, duration: 0.3 }); gsap.from(thing, ARRIVE[id]);
    if (id === "curious" || id === "unrepeatable") gsap.delayedCall(0.7, () => scatter(holder));
  }

  spot({ label: "A very small door", box: [160, 706, 60, 96], onUse: () => reveal(root, { label: "The little room", signal, onClose() {}, build(held) {
    const card = document.createElement("div"); card.className = "cardboard"; card.append(...content.hidden.creatorsRoom.map((t, i) => line(t, i ? "" : "title"))); held.append(card);
    if (!reduced()) gsap.from(card, { rotationY: -85, transformPerspective: 900, transformOrigin: "0% 50%", duration: 0.9, ease: "power2.out" });
  } }) });
  spot({ label: "The fox", box: [-192, 760, 126, 146], onUse: () => act(() => { fox.delight(); speak(root, { x: -140, y: 752 }, words.fox[0]); }) });
  stars.hide(touch, "museum", [-570, 700], signal);

  return scene({
    enter() { const tl = gsap.timeline(); fox.live(); return tl.add(talk.say(words.guide, { button: words.button, onButton: () => go(5), signal }), 0); },
    destroy: () => pan.stop(),
  });
}
