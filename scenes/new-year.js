import { preload } from "../js/stage.js";
import { begin } from "../js/scene-kit.js";
import { createFox, loadFox, speak } from "../js/ui/companion.js";
import { launch, world } from "../js/night.js";
import { reduced } from "../js/animation-manager.js";
const { gsap } = globalThis;

export const load = () => Promise.all([preload(world), loadFox()]);

export function createScene(root, { content, again, snow }) {
  const words = content.newYear, { stage, talk, act, spot, signal, scene } = begin(root, world, words.title);
  const plane = stage.plane("fox"), fox = act(() => createFox({ actor: [-66, 892, 0.9], body: plane.body }));
  gsap.set(fox.el, { opacity: 0 });
  let busy = false, pause = 1.1;

  const sky = spot({ label: "Light a firework", box: [-1000, 0, 2000, 520], onUse: (b, e) => (e.detail ? launch(snow, e.clientX / innerWidth, e.clientY / innerHeight, 1) : launch(snow)) });
  sky.classList.add("sky");
  spot({ label: "The fox", box: [-130, 742, 128, 156], onUse: () => act(() => {
    if (busy) return; busy = true;
    gsap.set(plane.img, { opacity: 0 }); gsap.set(fox.el, { opacity: 1 }); fox.delight(); speak(root, { x: -66, y: 732 }, words.fox[0]);
    gsap.delayedCall(3.6, () => { gsap.set(plane.img, { opacity: 1 }); gsap.set(fox.el, { opacity: 0 }); busy = false; });
  }) });

  // She turns each page herself, so no line can be missed.
  const beats = [...words.lines, ...words.farewell];
  function show(i) {
    const last = i === beats.length - 1, lines = last && content.signature ? [beats[i], content.signature] : [beats[i]];
    if (i === words.lines.length) pause = 3.4; // the fireworks quieten for the last words
    if (last && !reduced()) { pause = 1.6; [0.2, 0.5, 0.8].forEach((x, k) => gsap.delayedCall(0.3 + k * 0.25, () => launch(snow, x, 0.14 + (k % 2) * 0.08, 1))); }
    return talk.say(lines, { quiet: i > 0, signal, button: last ? words.button : words.next, onButton: () => act(() => (last ? again() : show(i + 1))) });
  }
  function sparkle() { launch(snow); gsap.delayedCall(pause * (0.6 + Math.random()), () => act(sparkle)); }

  return scene({ enter() { if (reduced()) launch(snow, 0.5, 0.1, 0.8); else sparkle(); return show(0); } });
}
