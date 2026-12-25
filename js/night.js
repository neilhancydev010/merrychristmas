import art from "../assets/images/world/art.js";
import propsArt from "../assets/images/props/art.js";
import { artwork, place } from "./stage.js";
import { prop } from "./ui/props.js";

// Scenes 7 and 8 show the same world, so one can become the other without a cut.
export const world = artwork(art, new URL("../assets/images/world/", import.meta.url));

// A prop hung on the sky, behind the hills: x and y are its middle, k its size.
export function hang(stage, [x, y, k], names) {
  const el = place(document.createElement("div"), [x, y, 0, 0], 560);
  el.className = "actor"; el.style.setProperty("--k", k);
  for (const name of names) { const [bx, by, w, h] = propsArt.find((p) => p.name === name).both.box; el.append(place(prop(name), [bx, by - 200, w, h])); }
  stage.plane("sky").body.append(el);
  return el;
}

// A firework somewhere in the sky, in pixels.
export const launch = (snow, x = 0.12 + Math.random() * 0.76, y = 0.07 + Math.random() * 0.36, size = 0.6 + Math.random() * 0.6) => snow.burst(x * innerWidth, y * innerHeight, size * Math.min(1.15, 0.55 + innerWidth / 1800));
