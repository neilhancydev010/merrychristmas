// Exports artwork pieces to WebP, trimmed, with their position in world units.
// Usage: node tools/bake.mjs scene-1   (writes assets/images/<scene>/ and art.js)
import { createRequire } from "node:module";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { defs } from "../design/kit.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");

const drawn = (n) => async () => (await import(`../design/scene-${n}.mjs`)).pieces.filter((p) => p.name !== "air").map((p) => ({ ...p, body: p.parts.join("") }));
const more = (key) => async () => (await import("../design/pieces.mjs"))[key].map((p) => ({ ...p, body: p.body ?? p.parts.join("") }));
const SOURCES = {
  "scene-1": drawn(1), "scene-2": drawn(2), "scene-3": drawn(3),
  "scene-4": more("scene4"), "scene-5": more("scene5"), "scene-6": more("scene6"), world: more("world"), props: more("props"),
  // The fox stands on its own origin, so any scene can place it.
  fox: async () => Object.entries((await import("../design/kit.mjs")).foxParts()).map(([name, body]) => ({ name, body })),
};
// phone: the middle of the world, sharp. wide: all of it. Small pieces need only one file.
const CROPS = { phone: { x: -330, w: 660, scale: 1.75 }, wide: { x: -1000, w: 2000, scale: 1.3 } };
const SPECIAL = {
  "scene-2": { phone: { x: -760, w: 1520, scale: 1.5 } }, // she can look around, so phones need more of it
  "scene-4": { phone: { x: -1000, w: 2000, scale: 1.4 } },
  props: { phone: { x: -250, w: 500, scale: 1.8 }, wide: { x: -250, w: 500, scale: 1 }, single: true },
  fox: { single: true, phone: { x: -160, w: 320, scale: 2.4 }, wide: { x: -160, w: 320, scale: 1 }, shift: 500 },
};

const scene = process.argv[2];
if (!SOURCES[scene]) { console.error(`Unknown scene. Choose: ${Object.keys(SOURCES).join(", ")}`); process.exit(1); }
Object.assign(CROPS, SPECIAL[scene]);
const shift = CROPS.shift ?? 0;
const dir = `assets/images/${scene}`;
const pieces = await SOURCES[scene]();
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

const browser = await chromium.launch();
async function render(piece, { x, w, scale }) {
  const page = await browser.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: scale });
  await page.setContent(`<style>body{margin:0;background:transparent}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="1000" viewBox="${x} 0 ${w} 1000"><defs>${defs()}</defs><g filter="url(#paper)"><g transform="translate(0 ${shift})">${piece.body}</g></g></svg>`);
  const png = (await page.screenshot({ omitBackground: true })).toString("base64");
  const r = await page.evaluate(async (data) => {
    const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let l = c.width, t = c.height, r = 0, b = 0;
    for (let y = 0; y < c.height; y++) for (let i = 0; i < c.width; i++) if (d[(y * c.width + i) * 4 + 3] > 3) { if (i < l) l = i; if (i > r) r = i; if (y < t) t = y; if (y > b) b = y; }
    const o = document.createElement("canvas"); o.width = r - l + 1; o.height = b - t + 1;
    o.getContext("2d").drawImage(c, -l, -t);
    return { l, t, w: o.width, h: o.height, url: o.toDataURL("image/webp", 0.78) };
  }, png);
  await page.close();
  const n = (v) => +v.toFixed(2);
  return { buffer: Buffer.from(r.url.split(",")[1], "base64"), px: r.w * r.h, box: [n(x + r.l / scale), n(r.t / scale - shift), n(r.w / scale), n(r.h / scale)] };
}
const art = [], total = { phone: [0, 0], wide: [0, 0] };
const GLOW = /<ellipse cx="([-\d.]+)" cy="([-\d.]+)" rx="([-\d.]+)" ry="([-\d.]+)" fill="url\(#lamp\)" opacity="([-\d.]+)"\/>/g;
for (const p of pieces) {
  let lights;
  if (p.live) { lights = [...p.body.matchAll(GLOW)].map((m) => m.slice(1).map(Number)); p.body = p.body.replace(GLOW, ""); }
  const extra = Object.fromEntries(["group", "off", "panes", "bulbs", "actor"].filter((k) => p[k]).map((k) => [k, p[k]]));
  if (p.actor) { art.push({ name: p.name, depth: p.depth, ...extra }); continue; }
  const files = {};
  const wide = await render(p, CROPS.wide);
  const [bx, , bw] = wide.box, small = !!CROPS.single || bx > CROPS.phone.x + 4 && bx + bw < CROPS.phone.x + CROPS.phone.w - 4;
  const phone = await render(p, CROPS.phone);
  for (const [kind, r] of Object.entries(small ? { both: phone } : { phone, wide })) {
    const file = `${p.name}${small ? "" : "-" + kind}.webp`;
    writeFileSync(`${dir}/${file}`, r.buffer);
    files[kind] = { file, box: r.box };
    for (const k of kind === "both" ? ["phone", "wide"] : [kind]) { total[k][0] += r.buffer.length; total[k][1] += r.px * 4; }
  }
  art.push({ name: p.name, depth: p.depth, ...(lights && { lights }), ...extra, ...files });
}
await browser.close();
writeFileSync(`${dir}/art.js`, `// Generated by tools/bake.mjs. box = [x, y, width, height], light = [x, y, rx, ry, opacity], in world units.\nexport default ${JSON.stringify(art, null, 1)};\n`);
for (const [k, [bytes, mem]] of Object.entries(total)) console.log(`${scene} ${k}: ${(bytes / 1024).toFixed(0)} KB download, ${(mem / 1048576).toFixed(0)} MB decoded`);
