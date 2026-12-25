import art from "../assets/images/scene-2/art.js";
import { artwork, preload } from "../js/stage.js";
import { begin } from "../js/scene-kit.js";
import { createFox, loadFox, speak } from "../js/ui/companion.js";
import { createPan } from "../js/ui/pan.js";
import { reveal } from "../js/ui/reveal.js";
import { line } from "../js/ui/props.js";
import { raise, reduced } from "../js/animation-manager.js";
const { gsap } = globalThis;

const picture = artwork(art, new URL("../assets/images/scene-2/", import.meta.url));
export const load = () => Promise.all([preload(picture), loadFox()]);

const HOMES = { left: "the green house", right: "the house by the tree", mill: "the house on the hill", bakery: "the yellow house", attic: "the smallest house", post: "the post office", "far-right": "the last house" };

export function createScene(root, { content, discoveries, go, stars }) {
  const words = content.village, { stage, talk, act, img, spot, signal, touch, scene } = begin(root, picture, words.title);
  const has = (id) => discoveries.has("lights", id), veil = document.createElement("div");
  veil.className = "veil"; touch.before(veil);
  const fox = act(() => createFox(stage.plane("fox")));
  const pan = act(() => createPan(root, stage, touch, { reach: 690, signal }));

  // Every light exists from the start, dark.
  const homes = {};
  for (const plane of stage.planes) for (const { id, boxes, glow: [x, y, rx, ry] } of plane.panes ?? []) homes[id] = {
    x, y, base: Math.max(...boxes.map((b) => b[1] + b[3])),
    glow: stage.lamp(plane, "light", [x - rx, y - ry, rx * 2, ry * 2]), panes: boxes.map((b) => stage.lamp(plane, "pane", b, { home: id })),
  };
  const bulb = (plane) => (plane.bulbs ?? []).map(([x, y, r]) => stage.lamp(plane, "bulb", [x - r, y - r, r * 2, r * 2]));
  const bulbs = bulb(stage.plane("tree")), ropes = bulb(stage.plane("homes"));
  const top = stage.lamp(stage.plane("tree"), "light", [-70, 343, 140, 140]), warmth = stage.lamp(stage.plane("tree"), "light", [-250, 380, 500, 420]);
  const dim = () => (has("tree") ? 0 : 0.34 - discoveries.count("lights") * 0.025);
  gsap.set(veil, { opacity: dim() });

  function light(id, tl = gsap.timeline(), at = 0) {
    const h = homes[id]; discoveries.find("lights", id);
    return tl.to(h.panes, { opacity: 1, duration: 0.25, stagger: 0.28 }, at).to(h.glow, { opacity: 0.55, duration: 0.9, ease: "sine.out" }, at);
  }
  for (const [id, name] of Object.entries(HOMES)) {
    const h = homes[id], w = id === "attic" ? 70 : 118;
    if (has(id)) gsap.set([...h.panes, h.glow], { opacity: (i, t) => (t === h.glow ? 0.55 : 1) });
    const b = spot({ label: `${has(id) ? "Knock at" : "Light the windows of"} ${name}`, box: [h.x - w / 2, h.y - 70, w, 104], onUse: () => act(() => {
      if (id === "post" && has(id)) return post();
      if (has(id)) return gsap.fromTo(h.panes, { opacity: 0.2 }, { opacity: 1, duration: 0.3, stagger: 0.12, overwrite: true });
      light(id); gsap.to(veil, { opacity: dim(), duration: 0.8 }); b.setAttribute("aria-label", `Knock at ${name}`); fox.glance(h.x < 122 ? -16 : 10);
      if (id === "post") gsap.delayedCall(0.9, post);
    }) });
  }
  const post = () => reveal(root, { label: "A letter from the post office", signal, onClose() {}, build(held) {
    const note = document.createElement("div"); note.className = "notice"; note.append(...content.hidden.postOffice.map((t, i) => line(t, i ? "" : "title"))); held.append(note);
    if (!reduced()) gsap.from(note, { y: 160, rotation: -8, duration: 0.7, ease: "back.out(1.2)" });
  } });

  // The snowman tips his hat. It falls over his eyes.
  let polite = true;
  spot({ label: "The snowman", box: [-172, 762, 84, 132], onUse: () => act(() => {
    const u = stage.unit(), hat = img("hat"), down = polite; polite = !polite;
    if (reduced()) return gsap.set(hat, { y: down ? 22 * u : 0 });
    gsap.timeline().to(hat, { y: -30 * u, rotation: down ? -28 : 0, duration: 0.35, ease: "power2.out", overwrite: true }).to(hat, { y: down ? 22 * u : 0, rotation: down ? 5 : 0, duration: 0.3, ease: "bounce.out" });
    gsap.fromTo(img("snowman"), { rotation: 0 }, { keyframes: { rotation: [0, 3, -2, 1, 0] }, transformOrigin: "50% 100%", duration: 0.7, delay: 0.5, overwrite: true });
  }) });
  let away = false;
  spot({ label: "The rabbit", box: [-352, 806, 70, 84], onUse: () => act(() => {
    const u = stage.unit(), r = img("rabbit"); away = !away;
    if (reduced()) return gsap.set(r, { x: away ? 60 * u : 0 });
    gsap.timeline({ overwrite: true }).to(r, { x: away ? 64 * u : 0, duration: 0.9, ease: "none" }, 0).to(r, { y: -26 * u, duration: 0.225, ease: "power2.out", yoyo: true, repeat: 3 }, 0);
  }) });
  spot({ label: "The fox", box: [80, 752, 122, 142], onUse: () => act(() => { fox.delight(); speak(root, { x: 122, y: 742 }, words.fox[0]); }) });
  stars.hide(touch, "chapel", [-82, 506], signal);

  let hint;
  const tree = spot({ label: "Light the tree", box: [-72, 408, 144, 286], onUse: () => act(lightTree) });
  tree.hidden = has("tree");
  function present(focus) {
    stage.plane("present").body.style.opacity = 1;
    const b = spot({ label: "Open the present under the tree", box: [-46, 696, 92, 76], onUse: () => go(3) });
    if (focus) b.focus({ preventScroll: true });
    if (!reduced()) gsap.to(img("present"), { rotation: 3, y: -4 * stage.unit(), transformOrigin: "50% 100%", duration: 0.16, yoyo: true, repeat: 3, repeatDelay: 0, delay: 2.4 });
    talk.say(words.present, { quiet: true });
  }
  function lightTree() {
    if (has("tree")) return;
    discoveries.find("lights", "tree"); hint?.kill(); tree.hidden = true; pan.go(0); fox.glance(-16);
    gsap.killTweensOf(top);
    const tl = gsap.timeline(), rest = Object.keys(HOMES).filter((id) => !has(id));
    if (reduced()) { gsap.set([...bulbs, ...ropes, top], { opacity: 1 }); rest.forEach((id) => { light(id).progress(1); }); gsap.set(warmth, { opacity: 0.7 }); gsap.set(veil, { opacity: 0 }); return present(true); }
    tl.to(bulbs, { opacity: 1, duration: 0.3, stagger: { amount: 1.5 } }, 0).to(top, { opacity: 1, duration: 0.6, ease: "back.out(2)" }, 1.5).to(warmth, { opacity: 0.7, duration: 1.4 }, 0.9).to(veil, { opacity: 0, duration: 1.6 }, 1.4);
    tl.to(ropes, { opacity: 1, duration: 0.25, stagger: { amount: 0.7 } }, 1.8);
    rest.forEach((id, i) => light(id, tl, 1.8 + i * 0.13));
    const p = stage.plane("present"), u = stage.unit();
    tl.set(p.body, { opacity: 1 }, 2.6).fromTo(p.img, { y: -230 * u, rotation: -14 }, { y: 0, rotation: 0, duration: 0.75, ease: "bounce.out" }, 2.6).call(() => { fox.delight(); act(() => present(true)); }, null, 3.4);
    return tl;
  }

  return scene({
    enter() {
      const done = has("tree");
      if (done) { gsap.set([...bulbs, ...ropes, top], { opacity: 1 }); gsap.set(warmth, { opacity: 0.7 }); }
      const tl = gsap.timeline().add(done ? (present(false), gsap.timeline()) : talk.say(words.lines));
      if (!reduced()) {
        fox.live();
        if (!done) { gsap.fromTo(top, { opacity: 0.1 }, { opacity: 0.65, duration: 1.4, ease: "sine.inOut", repeat: -1, yoyo: true }); hint = gsap.delayedCall(20, () => act(() => gsap.to(bulbs, { opacity: 0.8, duration: 0.3, stagger: 0.04, yoyo: true, repeat: 1 }))); }
      }
      return tl;
    },
    destroy: () => pan.stop(),
  });
}
