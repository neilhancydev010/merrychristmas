import art from "../assets/images/scene-1/art.js";
import { artwork, preload } from "../js/stage.js";
import { begin } from "../js/scene-kit.js";
import { createFox, loadFox } from "../js/ui/companion.js";
import { DUR, EASE, raise, reduced } from "../js/animation-manager.js";
const { gsap } = globalThis;

const picture = artwork(art, new URL("../assets/images/scene-1/", import.meta.url));
export const load = () => Promise.all([preload(picture), loadFox()]);

export function createScene(root, { content, go, stars }) {
  const words = content.invitation, { stage, talk, act, img, spot, signal, touch, scene } = begin(root, picture, words.title);
  const parts = stage.planes.filter((p) => p.group === "envelope").map((p) => p.body);
  const fox = act(() => createFox(stage.plane("fox")));
  let opened = false;

  const lift = (up) => { if (!opened) act(() => { gsap.to(parts, { y: up && !reduced() ? -7 * stage.unit() : 0, duration: DUR.quick, ease: EASE.enter, overwrite: "auto" }); fox.glance(up ? -14 : -6); }); };
  const envelope = spot({ label: words.open, box: [-120, 610, 240, 200], onAttention: lift, onUse: () => { if (!opened) { lift(false); opened = true; act(open); } } });
  spot({ label: "The fox", box: [98, 740, 130, 145], onUse: () => act(fox.delight) });
  stars.hide(touch, "path", [190, 668], signal);

  function open() {
    const u = stage.unit(), tl = gsap.timeline(), flap = img("flap"), back = img("flap-open"), halves = [img("seal-left"), img("seal-right")];
    const speak = () => { talk.say(words.card, { button: words.button, onButton: () => go(2), signal }); talk.el.querySelector(".button").focus({ preventScroll: true }); envelope.hidden = true; };
    gsap.set([stage.plane("card").body, stage.plane("flap-open").body], { opacity: 1 });
    if (reduced()) { gsap.set([flap, ...halves], { opacity: 0 }); gsap.set(img("card"), { y: -84 * u }); return tl.call(speak); }
    gsap.set(flap, { transformOrigin: "50% 0%" }); gsap.set(back, { transformOrigin: "50% 100%", scaleY: 0 });
    return tl
      .to(halves, { scale: 1.12, duration: 0.14, ease: "power2.out" }, "crack")
      .to(halves[0], { x: -20 * u, rotation: -50, duration: 0.7, ease: "power1.out" }, "crack+=.14").to(halves[1], { x: 22 * u, rotation: 60, duration: 0.7, ease: "power1.out" }, "<")
      .to(halves, { y: 95 * u, duration: 0.7, ease: "power2.in" }, "<").to(halves, { opacity: 0, duration: 0.2 }, "crack+=.7")
      .to(flap, { scaleY: 0, duration: 0.26, ease: "power2.in" }, "crack+=.38").set(flap, { opacity: 0 })
      .to(back, { scaleY: 1, duration: 0.34, ease: "back.out(1.5)" })
      .fromTo(img("card"), { y: 0 }, { y: -84 * u, duration: 0.85, ease: "back.out(1.3)" }, "rise-=.1")
      .to(stage.plane("envelope").lights, { opacity: 1, scale: 1.25, duration: 0.8 }, "<")
      .call(speak, null, "<.45");
  }

  return scene({
    enter() {
      const tl = raise(stage);
      if (!reduced()) {
        tl.from(stage.planes.flatMap((p) => p.lights), { opacity: 0, duration: 0.8, ease: "sine.out" }, 0.9);
        tl.call(() => act(() => { gsap.to(stage.plane("lantern").lights, { opacity: "-=0.16", duration: 1.7, ease: EASE.sway, repeat: -1, yoyo: true }); fox.live(); }));
      }
      return tl.add(talk.say(words.lines), reduced() ? 0 : 1.2);
    },
  });
}
