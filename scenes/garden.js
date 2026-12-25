import art from "../assets/images/scene-5/art.js";
import { artwork, preload } from "../js/stage.js";
import { begin } from "../js/scene-kit.js";
import { reveal } from "../js/ui/reveal.js";
import { heldGlobe, loadProps, prop } from "../js/ui/props.js";
import { reduced } from "../js/animation-manager.js";
const { gsap } = globalThis;

const picture = artwork(art, new URL("../assets/images/scene-5/", import.meta.url));
export const load = () => Promise.all([preload(picture), loadProps()]);

// Where the globes float, nearest the middle first, so the first four are in view on a phone.
const FLOAT = [[-150, 520], [-40, 610], [-170, 670], [30, 500], [-330, 560], [-450, 660], [400, 640], [560, 540]];

export function createScene(root, { content, discoveries, go, stars }) {
  const words = content.garden, { stage, talk, act, img, spot, signal, touch, scene } = begin(root, picture, words.title);
  const plane = stage.plane("cabin"), [home] = plane.panes, [x, y, rx, ry] = home.glow;
  const pane = stage.lamp(plane, "pane", home.boxes[0]), light = stage.lamp(plane, "light", [x - rx, y - ry, rx * 2, ry * 2]);
  const bulbs = stage.plane("tree").bulbs.map(([bx, by, r]) => stage.lamp(stage.plane("tree"), "bulb", [bx - r, by - r, r * 2, r * 2]));
  const leave = { button: words.button, onButton: () => go(6), signal };
  const memories = words.memories.filter((m) => m.photo || m.title || m.message).slice(0, FLOAT.length);

  const globes = memories.map((m, i) => {
    const [gx, gy] = FLOAT[i];
    const b = spot({ label: m.title || `Memory ${i + 1}`, box: [gx - 46, gy - 52, 92, 104], onUse: () => {
      discoveries.find("memories", String(i));
      reveal(root, { label: m.title || `Memory ${i + 1}`, signal, build: (held) => heldGlobe(held, { ...m, text: m.message }), onClose: () => act(() => talk.say(words.closing, { ...leave, quiet: true })) });
    } });
    b.classList.add("floating"); b.append(prop("globe"));
    return b;
  });

  spot({ label: "The sleeping fox", box: [40, 852, 120, 76], onUse: () => act(() => { if (!reduced()) gsap.fromTo(img("fox"), { scaleY: 1 }, { keyframes: { scaleY: [1, 1.07, 0.98, 1.04, 1] }, transformOrigin: "50% 100%", duration: 1.6, overwrite: true }); }) });
  spot({ label: "The cabin across the lake", box: [70, 540, 82, 74], onUse: () => go(6) });
  stars.hide(touch, "lake", [-60, 726], signal);

  return scene({
    enter() {
      const tl = gsap.timeline(), calm = reduced();
      tl.to(bulbs, { opacity: 0.85, duration: 0.6, stagger: calm ? 0 : 0.14 }, 0).to(pane, { opacity: 1, duration: 0.8 }, calm ? 0 : 1).to(light, { opacity: 0.9, duration: 1.2 }, "<");
      if (!calm && globes.length) gsap.to(globes.map((b) => b.firstChild), { y: 9, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.6 });
      return tl.add(talk.say(memories.length ? words.lines : [...words.lines, words.closing.at(-1)], leave), 0);
    },
  });
}
