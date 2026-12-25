import raw from "./content.js";
import { personalise } from "./content-tools.js";
import { createDirector } from "./scene-manager.js";
import { createDiscoveries } from "./discovery-manager.js";
import { createAudio } from "./audio-manager.js";
import { createStars } from "./ui/stars.js";
import { createSnow } from "./fx/particles.js";
import { travel, reduced } from "./animation-manager.js";
const { gsap } = globalThis;

const $ = (s) => document.querySelector(s), page = document.documentElement;
const content = personalise(raw);
gsap.config({ nullTargetWarn: false }); // a picture may have no lights
const SCENES = [
  { sound: "forest", module: () => import("../scenes/invitation.js") },
  { sound: "village", module: () => import("../scenes/village.js") },
  { sound: "village", module: () => import("../scenes/gifts.js") },
  { sound: "village", module: () => import("../scenes/museum.js") },
  { sound: "garden", module: () => import("../scenes/garden.js") },
  { sound: "cabin", module: () => import("../scenes/letter.js") },
  { sound: "newYear", module: () => import("../scenes/transition.js") },
  { sound: "newYear", module: () => import("../scenes/new-year.js") },
];

let storage; try { storage = sessionStorage; } catch {}
const discoveries = createDiscoveries(storage ?? { getItem: () => null, setItem() {}, removeItem() {} });
const snow = createSnow($("#snow"), { reduced });
const audio = createAudio({
  tracks: content.audio,
  make: (src) => Object.assign(new Audio(new URL(`../${src}`, import.meta.url).href), { preload: "auto" }),
  fade: (el, volume, done) => gsap.to(el, { volume, duration: 1.4, ease: "none", overwrite: true, onComplete: done }),
});

const stars = createStars($("#stars"), discoveries);
const context = { content, discoveries, audio, snow, stars, go, again };
let replaying = false;
const fetched = async (n) => { const m = await SCENES[n - 1].module(); await m.load(); return m; };

let scene = null; // the scene on stage, for the pointer
const director = createDirector({
  scenes: SCENES.map((_, i) => ({
    async load() { const m = await fetched(i + 1); return { createScene(root) { if (replaying) { discoveries.clear(); stars.refresh(); } return (scene = m.createScene(root, context)); } }; },
  })),
  mount(n) {
    const root = document.createElement("section");
    root.className = "scene"; root.dataset.scene = n; root.style.visibility = "hidden";
    $("#stage").append(root);
    return root;
  },
  transition: ({ from, to }) => {
    // Only the last night has stars; everywhere else it snows.
    const stars = to.index === 8 ? 1 : 0;
    gsap.to(snow, { still: stars, warm: stars, duration: from && !reduced() ? 1 : 0, overwrite: "auto", onComplete: () => reduced() && snow.redraw() });
    // No snow under a roof.
    gsap.to("#snow", { opacity: [4, 6].includes(to.index) ? 0 : 1, duration: reduced() ? 0 : 0.8 });
    page.classList.remove("loading"); audio.profile(SCENES[to.index - 1].sound); return travel({ from, to, snow, soft: from?.index === 7 && to.index === 8 });
  },
  onState(state, n) { page.dataset.sceneState = state; if (n) page.dataset.scene = n; $("#stage").inert = state !== "ready"; },
  onError({ error, retry }) {
    console.warn(error.message);
    const box = $("#trouble"); box.hidden = false;
    box.querySelector("button").onclick = async () => { box.hidden = true; if (await retry()) arrived(); };
    box.querySelector("button").focus();
  },
});

const wanted = () => Number(new URL(location).searchParams.get("scene") ?? 1);
function address(n) { const u = new URL(location); if (n === 1) u.searchParams.delete("scene"); else u.searchParams.set("scene", n); return u; }

// After arriving: note the address, move the reading position to the new scene, and quietly fetch the next one.
let firstArrival = true;
function arrived({ history: entry = "push", focus = true } = {}) {
  const n = director.current;
  if (entry === "push" && !firstArrival) history.pushState(null, "", address(n)); else history.replaceState(null, "", address(n));
  firstArrival = false;
  if (focus) scene?.heading?.focus({ preventScroll: true });
  if (SCENES[n]) fetched(n + 1).catch(() => {});
}
async function go(n, options) { if (await director.go(n)) arrived(options); }
async function again() { replaying = true; try { if (await director.go(1)) arrived(); } finally { replaying = false; } }

addEventListener("popstate", async () => {
  const n = wanted();
  if (await director.go(n, { queue: true })) arrived({ history: "replace" });
  else if (director.state === "ready" && director.current !== wanted()) history.replaceState(null, "", address(director.current));
});

// A tap or key during a journey hurries it.
const busy = () => page.dataset.sceneState !== "ready" && !page.classList.contains("loading");
addEventListener("pointerdown", () => busy() && director.skip());
addEventListener("keydown", (e) => ["Enter", " ", "Escape"].includes(e.key) && !e.repeat && busy() && director.skip());

if (matchMedia("(pointer: fine)").matches) addEventListener("pointermove", (e) => {
  if (page.dataset.sceneState === "ready" && !reduced()) scene?.stage?.look((e.clientX / innerWidth) * 2 - 1);
}, { passive: true });

const sound = $("#sound");
sound.hidden = !audio.available;
sound.addEventListener("click", () => { audio.toggle(); sound.setAttribute("aria-label", audio.on ? "Turn sound off" : "Turn sound on"); sound.dataset.on = audio.on; });
document.addEventListener("visibilitychange", () => (document.hidden ? audio.suspend() : audio.resume()));

page.dataset.sceneState = "loading";
const first = SCENES[wanted() - 1] ? wanted() : 1;
async function open() {
  // Fonts may be slow or blocked. The words still appear in the fallback after two seconds.
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2000))]);
  snow.start();
  if (await director.go(first)) arrived({ focus: false });
}
open();
