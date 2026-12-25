import { place, preload } from "../js/stage.js";
import { begin } from "../js/scene-kit.js";
import { hang, launch, world } from "../js/night.js";
import { loadProps } from "../js/ui/props.js";
import { reduced } from "../js/animation-manager.js";
const { gsap } = globalThis;

export const load = () => Promise.all([preload(world), loadProps()]);

// The year turns. Snow becomes gold, gold becomes stars, and the clock reaches twelve.
export function createScene(root, { content, discoveries, go, snow }) {
  const words = content.transition, { stage, talk, act, signal, scene } = begin(root, world, words.title);
  const calm = reduced(), next = () => go(8);
  const clock = act(() => hang(stage, [0, 412, 0.5], ["clock"])), clouds = act(() => [hang(stage, [-78, 420, 1], ["cloud"]), hang(stage, [84, 440, 1.05], ["cloud"])]);
  const hands = document.createElementNS("http://www.w3.org/2000/svg", "svg"); hands.setAttribute("viewBox", "-150 -150 300 300"); place(hands, [-150, -150, 300, 300]);
  hands.innerHTML = '<path class="hour" d="M-5 14-4-62 0-74 4-62 5 14Z"/><path class="minute" d="M-4 20-3-94 0-108 3-94 4 20Z"/><circle r="9"/>';
  clock.append(hands);
  const ribbons = stage.plane("ribbons").body, lights = stage.planes.flatMap((p) => p.lights);
  gsap.set([clock, ...clouds, ribbons], { opacity: 0 });
  act(() => { gsap.set(hands.querySelector(".hour"), { svgOrigin: "0 0", rotation: -8 }); gsap.set(hands.querySelector(".minute"), { svgOrigin: "0 0", rotation: -84 }); });

  // All five stars found: they join in the sky.
  function constellation() {
    const points = [[-150, 70], [-70, 22], [0, 86], [78, 30], [150, 78]], star = "M0-16 4.4-5.4 15.6-4.6 7 2.7 9.7 13.6 0 7.6-9.7 13.6-7 2.7-15.6-4.6-4.4-5.4Z";
    const el = document.createElement("div"); el.className = "constellation";
    el.innerHTML = `<svg viewBox="-175 0 350 110" aria-hidden="true"><polyline points="${points.join(" ")}" pathLength="1"/>${points.map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.7)" d="${star}"/>`).join("")}</svg>`;
    root.append(el);
    const tl = gsap.timeline().from(el.querySelectorAll("path"), { opacity: 0, duration: 0.5, stagger: calm ? 0 : 0.18 }).fromTo(el.querySelector("polyline"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: calm ? 0.1 : 1.6, ease: "sine.inOut" }, "<0.3");
    if (content.hidden.constellation) tl.add(talk.say([content.hidden.constellation], { ...skip, quiet: true }), "<0.6");
    return tl.to(el, { opacity: 0, duration: 0.8 }, "+=3.2").call(() => el.remove());
  }
  const skip = { button: words.skip, onButton: next, signal };

  return scene({
    enter() {
      const tl = gsap.timeline(), mood = (to, at, duration) => tl.to(snow, { ...to, duration: calm ? 0.1 : duration, ease: "sine.inOut", onComplete: () => calm && snow.redraw() }, at);
      if (!calm) {
        for (const p of stage.planes) tl.from(p.body, { scale: 1 + p.depth * 0.9, y: 120 * p.depth * stage.unit(), transformOrigin: "50% 50%", duration: 7.5, ease: "sine.inOut" }, 0);
        tl.from(lights, { opacity: 0.15, duration: 3, stagger: { amount: 2 } }, 1.5);
      }
      mood({ warm: 1 }, 0.8, 3);
      act(() => gsap.delayedCall(0.4, () => talk.say([], skip)));
      mood({ still: 1 }, 5, 3);
      let t = 8;
      if (discoveries.count("stars") >= 5) { tl.call(() => act(constellation), null, t); t += 6.4; }
      tl.call(() => talk.say(words.lines, { ...skip, quiet: true }), null, t);
      tl.to([clock, ...clouds], { opacity: 1, duration: calm ? 0.2 : 0.8 }, t);
      if (!calm) tl.to(clouds[0], { x: -190 * stage.unit(), duration: 2.6, ease: "sine.inOut" }, t + 0.6).to(clouds[1], { x: 190 * stage.unit(), duration: 2.6, ease: "sine.inOut" }, "<");
      else tl.set(clouds, { opacity: 0 }, t + 0.3);
      tl.to(hands.querySelector(".minute"), { rotation: 0, duration: calm ? 0.2 : 3.4, ease: "power1.in" }, t + 2.4).to(hands.querySelector(".hour"), { rotation: 0, duration: calm ? 0.2 : 3.4, ease: "power1.in" }, "<");
      tl.addLabel("midnight", t + 5.9).to(ribbons, { opacity: 1, duration: 0.6 }, "midnight");
      if (!calm) tl.fromTo(clock, { scale: 1 }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1 }, "midnight");
      tl.call(() => launch(snow, 0.5, 0.2, 1), null, "midnight+=.3").call(() => talk.say(words.closing, { ...skip, quiet: true }), null, "midnight+=.8");
      [[0.2, 0.16], [0.8, 0.13], [0.35, 0.3]].forEach(([x, y], i) => tl.call(() => launch(snow, x, y, 0.8), null, `midnight+=${1.3 + i * 0.5}`));
      tl.to([clock, ...clouds], { opacity: 0, duration: 1 }, "midnight+=3").call(next, null, "midnight+=4.6");
      return gsap.timeline(); // arrive at once; the show goes on by itself
    },
  });
}
