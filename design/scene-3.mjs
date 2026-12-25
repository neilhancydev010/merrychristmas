// Scene 3, "A Christmas surprise": under the lowest branches, level with the snow.
import { C, sheet, fir, star, glow, present, globe, house, mix, rng } from "./kit.mjs";
export const pieces = [];
let L;
const piece = (name, depth, extra) => { L = []; pieces.push({ name, depth, parts: L, ...extra }); };
const f = (n) => +n.toFixed(1);

piece("sky", 0.05);
L.push(`<linearGradient id="s3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0F2A2C"/><stop offset=".5" stop-color="#1C4448"/><stop offset=".72" stop-color="#3F737A"/></linearGradient><rect x="-1000" width="2000" height="1000" fill="url(#s3)"/>`);
const r = rng(12);
for (let i = 0; i < 26; i++) { const x = r() * 1900 - 950, y = 500 + r() * 160; L.push(glow(f(x), f(y), f(16 + r() * 30), undefined, f(0.2 + r() * 0.4))); }
piece("far", 0.2);
for (let x = -980; x < 1000; x += 74) L.push(fir(x + r() * 20, 690 + r() * 12, 120 + r() * 90, { seed: x + 7000, tone: "#2E5F5E", dark: "#2E5F5E", snow: "#5F9099", detail: 0, w: 0.5 }));
L.push(sheet([[-1000, 684], [-600, 668], [-200, 680], [200, 670], [600, 682], [1000, 668]], "#5C8F9B", { rimO: 0.4 }));

// Boughs hang from above the frame.
const bough = (x, tip, seed, tone, dark, snow, h = 820) => fir(x, tip, h, { seed, tone, dark, snow, w: 0.95, tiers: 4, snowAmount: 0.42 });
const bauble = (x, y, c, s = 16) => `<path d="M${x},${y - 78}V${y - s}" stroke="${C.champ600}" stroke-width="2"/><g filter="url(#sNear)"><circle cx="${x}" cy="${y}" r="${s}" fill="${c}"/><rect x="${x - 4}" y="${y - s - 5}" width="8" height="7" rx="2" fill="${C.champ600}"/></g><path d="M${x},${y - s}A${s},${s} 0 0 1 ${x},${y + s}A${s * 0.7},${s} 0 0 0 ${x},${y - s}Z" fill="${C.forest950}" opacity=".22"/><circle cx="${x - s * 0.35}" cy="${y - s * 0.35}" r="${f(s * 0.2)}" fill="#fff" opacity=".7"/>`;
piece("boughs-back", 0.35);
for (const [x, y, s] of [[-800, 440, 91], [-300, 400, 92], [260, 396, 93], [780, 436, 94]]) L.push(bough(x, y, s, "#24503F", "#163529", "#6F9AA3"));
piece("boughs", 0.5);
for (const [x, y, s] of [[-1000, 480, 81], [-540, 424, 82], [0, 366, 83], [540, 424, 84], [1000, 484, 85]]) L.push(bough(x, y, s, "#2F6350", "#1A3F31", "#A9CAD0"));
for (const b of [[-196, 398, C.champ300], [-104, 424, C.ice500, 13], [96, 428, "#D98F3C", 14], [188, 396, C.champ300], [-430, 462, C.ice300], [440, 466, C.champ300], [700, 520, "#D98F3C"], [-720, 516, C.champ300], [-316, 432, "#D98F3C", 13], [318, 436, C.ice500, 13]]) L.push(bauble(...b));

piece("ground", 0.55);
L.push(`<linearGradient id="g3" x1="0" y1="740" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9CC3CE"/><stop offset=".5" stop-color="#74A4B3"/><stop offset="1" stop-color="#3C6978"/></linearGradient>`);
L.push(sheet([[-1000, 768], [-640, 744], [-300, 762], [0, 752], [300, 764], [660, 742], [1000, 770]], "url(#g3)", { rimO: 0.8 }));
const P = (x, b, w, h, o) => `<ellipse cx="${x + 6}" cy="${b + 1}" rx="${f(w * 0.62)}" ry="${f(h * 0.08 + 4)}" fill="#1E3E46" opacity=".5" filter="url(#blur6)"/>` + present(x, b, w, h, o);
L.push(P(-300, 806, 110, 84, { box: C.sage300, ribbon: C.forest600 }), P(-176, 812, 84, 104, { box: C.ice500, ribbon: C.snow }), P(182, 812, 92, 78, { box: C.champ600, ribbon: C.cream }), P(296, 808, 96, 130, { box: C.sage500 }), P(-470, 850, 170, 130, { box: C.forest600 }), P(470, 852, 170, 110, { box: C.ice500, ribbon: C.champ300 }), P(680, 860, 130, 180, { box: C.sage300, ribbon: C.forest600 }), P(-700, 864, 180, 96, { box: C.champ600, ribbon: C.snow }), P(870, 880, 150, 120, { box: C.forest600 }), P(-900, 884, 150, 170, { box: C.ice500, ribbon: C.snow }));

// The box: back, then the gifts, then its front, so that the gifts rise out of it.
const X = 0, B = 912, W = 216, H = 132, T = B - H;
piece("box-back", 0.6, { group: "box" });
L.push(`<ellipse cx="8" cy="${B + 2}" rx="138" ry="15" fill="#1E3E46" opacity=".6" filter="url(#blur6)"/><path d="M${-W / 2 + 4},${T + 6}L${-W / 2 + 22},${T - 16}H${W / 2 - 22}L${W / 2 - 4},${T + 6}Z" fill="#16352A"/>`);
piece("gift-star", 0.6, { group: "box", off: true });
L.push(`<g transform="rotate(-10 -146 596)" filter="url(#sNear)"><path d="${star(-146, 596, 50)}" fill="${C.champ300}"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M-146,596L-146,546L${f(-146 + 22.5 * Math.sin(Math.PI / 5))},${f(596 - 22.5 * Math.cos(Math.PI / 5))}Z" fill="${C.amber400}" opacity=".45" transform="rotate(${i * 72} -146 596)"/>`).join("")}</g>`);
piece("gift-globe", 0.6, { group: "box", off: true });
L.push(globe(0, 560, 56, `<g>${fir(-24, 584, 50, { detail: 1, seed: 3, snow: C.snow })}${house(10, 584, 32, 22)}</g>`).replace(/^<g><ellipse[^>]*\/>/, "<g>"));
piece("gift-letter", 0.6, { group: "box", off: true });
L.push(`<g transform="translate(146 602) rotate(9)" filter="url(#sNear)"><rect x="-50" y="-34" width="100" height="68" rx="3" fill="${C.cream}"/><path d="M-50,-34L0,8L50,-34" fill="#F3E3C4" stroke="${C.champ600}" stroke-width="2"/><circle cy="8" r="10" fill="#C98A34"/><path d="M0,14c-9,-6 -6,-12 0,-8c6,-4 9,2 0,8Z" fill="#FFE2AC"/></g>`);
piece("box", 0.6, { group: "box" });
L.push(`<g filter="url(#sNear)"><rect x="${-W / 2}" y="${T}" width="${W}" height="${H}" rx="4" fill="${C.forest600}"/><rect y="${T}" width="${W / 2}" height="${H}" fill="${C.forest950}" opacity=".2"/><rect x="-15" y="${T}" width="30" height="${H}" fill="${C.champ300}"/><rect x="0" y="${T}" width="15" height="${H}" fill="${C.champ600}" opacity=".3"/></g>`);
piece("lid", 0.6, { group: "box" });
L.push(`<g filter="url(#sNear)"><rect x="${-W / 2 - 10}" y="${T - 26}" width="${W + 20}" height="38" rx="5" fill="${mix(C.forest600, C.snow, 0.14)}"/><rect y="${T - 26}" width="${W / 2 + 10}" height="38" rx="5" fill="${C.forest950}" opacity=".16"/><rect x="-15" y="${T - 26}" width="30" height="38" fill="${C.champ300}"/></g>`);
piece("bow", 0.6, { group: "box" });
L.push(`<g filter="url(#sNear)"><path d="M0,${T - 26}C-26,${T - 86} -84,${T - 84} -76,${T - 48}C-70,${T - 24} -28,${T - 22} 0,${T - 26}C26,${T - 86} 84,${T - 84} 76,${T - 48}C70,${T - 24} 28,${T - 22} 0,${T - 26}Z" fill="${C.champ300}"/><path d="M-8,${T - 30}C-26,${T - 62} -60,${T - 66} -58,${T - 48}C-54,${T - 34} -28,${T - 30} -8,${T - 30}ZM8,${T - 30}C26,${T - 62} 60,${T - 66} 58,${T - 48}C54,${T - 34} 28,${T - 30} 8,${T - 30}Z" fill="${C.champ600}" opacity=".5"/><path d="M-6,${T - 26}L-44,${T + 14}L-30,${T + 14}L-26,${T + 26}L4,${T - 22}ZM6,${T - 26}L40,${T + 10}L28,${T + 12}L24,${T + 24}L-4,${T - 22}Z" fill="${C.champ300}"/><rect x="-13" y="${T - 40}" width="26" height="22" rx="8" fill="${C.cream}"/></g>`);

piece("front", 1);
L.push(sheet([[-1000, 916], [-700, 930], [-380, 952], [-120, 966], [120, 968], [400, 950], [720, 928], [1000, 912]], "#2A5661", { rim: C.ice300, rimO: 0.5 }));
L.push(bough(-1010, 330, 95, "#17382B", "#0D1F17", "#4E7780", 620), bough(1010, 330, 96, "#17382B", "#0D1F17", "#4E7780", 620));
