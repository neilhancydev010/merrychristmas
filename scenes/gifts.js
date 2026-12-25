import art from "../assets/images/scene-3/art.js";
import { artwork, preload } from "../js/stage.js";
import { begin } from "../js/scene-kit.js";
import { reveal } from "../js/ui/reveal.js";
import { heldGlobe, line, loadProps, scatter } from "../js/ui/props.js";
import { reduced } from "../js/animation-manager.js";
const { gsap } = globalThis;

const picture = artwork(art, new URL("../assets/images/scene-3/", import.meta.url));
export const load = () => Promise.all([preload(picture), loadProps()]);

const GIFTS = [["star", "The little star", [-198, 542, 104, 106]], ["globe", "The snow globe", [-62, 500, 124, 140]], ["letter", "The tiny letter", [90, 560, 112, 86]]];

export function createScene(root, { content, discoveries, go }) {
  const words = content.gifts, { stage, talk, act, img, spot, signal, scene } = begin(root, picture, words.title);
  const boxPlane = stage.plane("box-back"), shine = stage.lamp(boxPlane, "light", [-300, 480, 600, 620]);
  let walking = false;

  const ribbon = spot({ label: "Pull the ribbon", box: [-112, 700, 224, 214], onAttention: (up) => { if (!ribbon.hidden) act(() => gsap.to([img("bow"), img("lid")], { y: up && !reduced() ? -7 * stage.unit() : 0, duration: 0.3, overwrite: "auto" })); }, onUse: () => act(open) });

  function open() {
    if (ribbon.hidden) return;
    ribbon.hidden = true; discoveries.find("gifts-box", "open");
    const u = stage.unit(), gifts = GIFTS.map(([id]) => img(`gift-${id}`)), bodies = GIFTS.map(([id]) => stage.plane(`gift-${id}`).body);
    const ready = () => act(() => {
      GIFTS.forEach(([id, label, box], i) => { const b = spot({ label, box, onUse: () => hold(id, label) }); if (!i) b.focus({ preventScroll: true }); });
      if (!reduced()) gsap.to(gifts, { y: 7 * u, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.5 });
    });
    const tl = gsap.timeline();
    if (reduced()) { gsap.set(img("bow"), { opacity: 0 }); gsap.set(img("lid"), { x: 128 * u, y: 96 * u, rotation: 24 }); gsap.set(bodies, { opacity: 1 }); gsap.set(shine, { opacity: 0.9 }); return tl.call(ready); }
    return tl
      .to(img("bow"), { scaleX: 1.2, scaleY: 0.8, duration: 0.18 }).to(img("bow"), { y: 150 * u, x: -90 * u, rotation: -70, duration: 0.7, ease: "power2.in" }).to(img("bow"), { opacity: 0, duration: 0.2 }, "-=.15")
      .to(img("lid"), { y: -40 * u, duration: 0.3, ease: "power2.out" }, 0.45).to(img("lid"), { x: 128 * u, y: 96 * u, rotation: 24, duration: 0.6, ease: "power2.in" })
      .to(shine, { opacity: 0.95, duration: 0.9 }, 0.7)
      .set(bodies, { opacity: 1 }, 1).fromTo(gifts, { y: (i) => [250, 280, 250][i] * u, x: (i) => [140, 0, -140][i] * u, scale: 0.3 }, { y: 0, x: 0, scale: 1, duration: 1, ease: "back.out(1.2)", stagger: 0.2 }, 1)
      .call(ready, null, 2.1);
  }

  const build = {
    star(held) {
      const kite = (i) => `<g class="arm"><path d="M0 0-26.5-36.4 0-100Z" fill="#F4DDAE"/><path d="M0 0 26.5-36.4 0-100Z" fill="#D9A95A"/></g>`;
      held.insertAdjacentHTML("beforeend", `<div class="big-star"><svg viewBox="-110 -110 220 220" aria-hidden="true">${[0, 1, 2, 3, 4].map(kite).join("")}</svg></div>`);
      held.append(line(words.star));
      const arms = held.querySelectorAll(".arm"), place = (i) => i * 72;
      if (reduced()) return gsap.set(arms, { rotation: place, svgOrigin: "0 0" }) && undefined;
      gsap.timeline().fromTo(arms, { rotation: 0, scale: 0.5, svgOrigin: "0 0" }, { scale: 1, duration: 0.4, ease: "back.out(1.6)" }).to(arms, { rotation: place, svgOrigin: "0 0", duration: 1.1, ease: "back.out(1.1)" }).call(() => scatter(held.querySelector(".big-star")), null, "-=.45");
      gsap.from(held.querySelector("p"), { opacity: 0, y: 8, duration: 0.6, delay: 1.1 });
    },
    globe: (held) => heldGlobe(held, { ...words.globe, text: words.globe.text || (words.globe.photo ? "" : words.globe.without) }),
    letter(held) {
      const paper = document.createElement("div"); paper.className = "folded"; paper.append(...words.letter.map((t) => line(t))); held.append(paper);
      if (reduced()) return;
      const [first, ...rest] = paper.children;
      gsap.set(rest, { transformPerspective: 900, transformOrigin: "50% 0%" });
      const tl = gsap.timeline().from(first, { scale: 0.5, opacity: 0, duration: 0.45, ease: "back.out(1.4)" });
      rest.forEach((p) => tl.fromTo(p, { rotationX: -100, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.75, ease: "power2.out" }, "+=.35"));
    },
  };
  function hold(id, label) {
    discoveries.find("gifts", id);
    reveal(root, { label, signal, build: build[id], onClose() {
      if (walking) return;
      walking = true; act(() => talk.say([], { button: words.button, onButton: () => go(4), signal }));
    } });
  }

  return scene({ enter: () => { const tl = gsap.timeline().add(talk.say([])); if (discoveries.has("gifts-box", "open")) tl.call(() => act(open)); return tl; } });
}
