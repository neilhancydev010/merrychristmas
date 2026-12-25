// Scene 2, "Welcome to your little world". Drawn dark: the browser adds each light she turns on.
import { C, sheet, curve, fir, birch, house, chapel, star, glow, pathLamp, rabbit, snowmanBody, snowmanHat, present, tree, panes, bulbs, rope, opening, hangingStar, rng } from "./kit.mjs";
export const pieces = [];
let L;
const piece = (name, depth, extra) => { L = []; pieces.push({ name, depth, parts: L, ...extra }); };

piece("sky", 0.05);
L.push(`<linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D4149"/><stop offset=".38" stop-color="#35656F"/><stop offset=".5" stop-color="#6F9FA6"/><stop offset=".58" stop-color="#C9C6A4"/></linearGradient><rect x="-1000" width="2000" height="1000" fill="url(#sky2)"/>`);
L.push(opening(760, 176, 566, "#2D5960", 13, 22), opening(930, 216, 572, "#1F444A", 18, 20), opening(1080, 262, 580, "#143036", 22, 18));
piece("mobile", 0.1);
for (const s of [[-70, 58, 7], [58, 84, 9], [178, 50, 6], [-190, 96, 8], [-420, 120, 11], [-300, 60, 8], [-620, 84, 9], [330, 118, 11], [480, 58, 8], [650, 150, 11], [-780, 170, 10], [830, 92, 10]]) L.push(hangingStar(...s));

piece("far", 0.15);
L.push(sheet([[-1000, 506], [-760, 460], [-520, 494], [-300, 456], [-90, 500], [120, 486], [330, 446], [560, 490], [780, 452], [1000, 500]], "#4F8085", { rimO: 0.35 }));
const rf = rng(31);
for (let x = -980; x < 990; x += 30 + rf() * 24) L.push(fir(x, 540 + rf() * 14, 54 + rf() * 60, { seed: x + 2300, tone: "#3F6E70", dark: "#3F6E70", snow: "#7CA7AC", detail: 0, w: 0.46 }));
L.push(sheet([[-1000, 550], [-640, 532], [-300, 546], [-110, 540], [60, 548], [260, 536], [620, 534], [1000, 552]], "#6F9FA6", { rimO: 0.5 }));

// Houses: [id, x, base, width, height, wall, roof]
export const homes = {
  back: [["mill", -336, 622, 112, 80, "#7E9F8C", C.forest600], ["bakery", 344, 620, 108, 78, "#C9B683", C.champ600], ["attic", 118, 604, 74, 54, "#A9BDA8", C.forest600]],
  front: [["left", -184, 722, 130, 94, "#87A58F", C.forest800], ["right", 190, 726, 124, 90, "#B4C6B2", C.forest600], ["post", -566, 740, 176, 122, "#CDB985", C.forest600], ["far-right", 584, 738, 168, 116, "#86A38A", C.champ600]],
};
const draw = ([, x, b, w, h, wall, roof]) => house(x, b, w, h, { wall, roof, lit: false });
const windowsOf = (list) => list.map(([id, x, b, w, h]) => ({ id, boxes: panes(x, b, w, h), glow: [x, b - h * 0.4, w * 1.15, h * 1.1] }));

piece("back", 0.35, { panes: windowsOf(homes.back) });
const rb = rng(8);
for (const [c, n, big] of [[-880, 5, 1.1], [-690, 3, 1], [-470, 3, 0.8], [-232, 2, 0.6], [236, 2, 0.62], [470, 3, 0.85], [700, 4, 1.05], [900, 5, 1.1]]) for (let k = 0; k < n; k++) { const o = k - (n - 1) / 2; L.push(fir(c + o * 48 * big, 604 + rb() * 14, 190 * big * (1 - Math.abs(o) * 0.17 + rb() * 0.1), { seed: c + k * 9 + 5000, tone: k % 2 ? "#33604F" : "#2A5445", dark: "#1C3F33", snow: "#A9CAD0", detail: 1, w: 0.48, snowAmount: 0.72 })); }
L.push(sheet([[-1000, 604], [-700, 584], [-420, 600], [-180, 590], [0, 596], [170, 588], [420, 598], [720, 582], [1000, 602]], "#83AEB9", { rimO: 0.6 }));
L.push(chapel(-104, 606, 92).replace(C.amber200, "#2B4246").replace(/<ellipse[^>]*\/>/, ""), ...homes.back.map(draw));

piece("ground", 0.5);
L.push(`<linearGradient id="g2" x1="0" y1="630" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#A3C8D2"/><stop offset=".45" stop-color="#7BABBA"/><stop offset="1" stop-color="#416F80"/></linearGradient>`);
L.push(sheet([[-1000, 662], [-720, 640], [-430, 656], [-190, 644], [0, 650], [190, 642], [450, 658], [740, 638], [1000, 664]], "url(#g2)", { rimO: 0.8 }));
const pl = [[-46, 700], [-78, 752], [-60, 810], [-96, 880], [-190, 1010]], pr = [[150, 1010], [70, 880], [64, 810], [84, 752], [46, 700]];
L.push(`<linearGradient id="p2" x1="0" y1="700" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#CFDCD6"/><stop offset="1" stop-color="#7FA6AE"/></linearGradient><path d="${curve(pl) + curve(pr).replace("M", "L")}Z" fill="url(#p2)" opacity=".8"/>`);
L.push(fir(-420, 742, 250, { seed: 61, tone: "#3C6D55", dark: "#1D3F30", snow: "#CFE4EA", snowAmount: 0.86 }), fir(430, 744, 262, { seed: 62, tone: "#3C6D55", dark: "#1D3F30", snow: "#CFE4EA", snowAmount: 0.86 }), fir(-780, 780, 360, { seed: 63, tone: "#3C6D55", dark: "#1D3F30", snow: "#CFE4EA" }), fir(800, 784, 380, { seed: 64, tone: "#3C6D55", dark: "#1D3F30", snow: "#CFE4EA" }));

piece("homes", 0.5, { panes: windowsOf(homes.front) });
const ropes = [rope(-506, 652, -240, 652, 26, 8), rope(246, 656, 520, 656, 26, 8)];
L.push(...homes.front.map(draw), ...ropes.map((r) => r.svg));
L.push(`<g filter="url(#sNear)"><rect x="-592" y="586" width="52" height="32" rx="3" fill="${C.wood}"/><path d="M-586,591h40v22h-40Z" fill="${C.cream}"/><path d="M-586,591l20,13l20,-13" fill="none" stroke="${C.champ600}" stroke-width="2"/></g>`);
pieces.at(-1).bulbs = ropes.flatMap((r) => r.bulbs);

piece("tree", 0.55);
L.push(`<ellipse cx="8" cy="718" rx="120" ry="14" fill="#24464A" opacity=".5" filter="url(#blur6)"/>`, tree(0, 716, 300, { seed: 7, lit: 0, topper: false, balls: 16 }));
L.push(`<path d="${star(0, 413, 17)}" fill="${C.champ300}" filter="url(#sNear)"/>`);
pieces.at(-1).bulbs = bulbs(0, 716, 300, 5, 26);

piece("lamps", 0.55);
for (const [x, y, s] of [[-104, 790, 84], [112, 792, 84], [-400, 800, 84], [420, 804, 84]]) L.push(pathLamp(x, y, s));

piece("present", 0.58, { off: true });
L.push(`<ellipse cx="4" cy="766" rx="40" ry="6" fill="#24464A" opacity=".5" filter="url(#blur6)"/>`, present(0, 764, 64, 50, { box: C.forest600 }));
piece("snowman", 0.6);
L.push(`<ellipse cx="-126" cy="892" rx="44" ry="8" fill="#24464A" opacity=".45" filter="url(#blur6)"/>`, snowmanBody(-130, 890, 1));
piece("hat", 0.6, { group: "snowman" });
L.push(snowmanHat(-130, 890, 1));
piece("rabbit", 0.6);
L.push(rabbit(-318, 884, 0.62));
piece("fox", 0.6, { actor: [122, 890, 0.76] });

piece("front", 1);
L.push(sheet([[-1000, 880], [-760, 908], [-420, 930], [-120, 950], [120, 952], [420, 928], [760, 904], [1000, 876]], "#2E5C66", { rim: C.ice300, rimO: 0.5 }));
const F = (x, b, h, seed, w = 0.6) => fir(x, b, h, { seed, tone: "#1E4334", dark: "#0F271D", snow: "#6F9AA3", w, snowAmount: 0.7 });
L.push(F(-930, 1060, 560, 71), F(940, 1060, 580, 72), F(-700, 1064, 250, 73, 0.75), F(716, 1064, 240, 74, 0.75));
L.push(sheet([[-1000, 950], [-700, 944], [-420, 966], [-200, 980], [0, 986], [220, 978], [460, 962], [740, 940], [1000, 954]], "#12302F", { rim: C.ice500, rimO: 0.45 }));
