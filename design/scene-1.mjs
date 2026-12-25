// Builds design/scene-1.html: a finished still of scene 1, "The invitation".
import { writeFileSync } from "node:fs";
import { C, mix, rng, svg, sheet, curve, fir, birch, house, chapel, star, glow, pathLamp, fox, snowfall, grain, opening } from "./kit.mjs";

// Artwork is split into pieces, back to front. depth drives parallax and the camera.
export const pieces = [];
let L;
const piece = (name, depth) => { L = []; pieces.push({ name, depth, parts: L }); };
piece("sky", 0.05);
// SKY: nested paper openings, darkest nearest the viewer
L.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D4149"/><stop offset=".4" stop-color="#3C6E77"/><stop offset=".5" stop-color="#86AFAE"/><stop offset=".58" stop-color="#F2CF94"/></linearGradient><rect x="-1000" width="2000" height="1000" fill="url(#sky)"/>`);
L.push(glow(0, 520, 520, 200, 0.55));
L.push(opening(640, 158, 566, "#2D5960", 3, 22), opening(820, 212, 572, "#1F444A", 8, 20));
L.push(opening(1000, 268, 580, "#143036", 12, 18));

piece("mobile", 0.1);
// Moon and hanging stars, on threads like a paper mobile
const thread = (x, y) => `<path d="M${x},0V${y}" stroke="${C.champ300}" stroke-width="1" opacity=".45"/>`;
L.push(glow(-148, 92, 120, 120, 0.9, "moonGlow"), thread(-148, 60), `<g filter="url(#sNear)"><path d="M-136,58A36,36 0 1 0 -114,108A30,30 0 1 1 -136,58Z" fill="${C.snow}"/></g>`);
for (const [x, y, s] of [[36, 52, 8], [112, 84, 6], [-420, 150, 12], [-300, 64, 8], [-610, 96, 9], [330, 130, 12], [470, 62, 8], [640, 168, 11], [-760, 190, 10], [820, 92, 10]]) L.push(thread(x, y - s), `<path d="${star(x, y, s)}" fill="${C.champ300}" filter="url(#sNear)"/>`);

piece("far", 0.15);
// FAR: pale hills and haze trees
L.push(sheet([[-1000, 520], [-760, 470], [-520, 500], [-300, 462], [-90, 516], [120, 500], [330, 455], [560, 498], [780, 462], [1000, 510]], "#4F8085", { rimO: 0.35 }));
const rf = rng(21);
for (let x = -980; x < 990; x += 27 + rf() * 22) { if (Math.abs(x - 10) < 135) continue; const h = 56 + rf() * 58; L.push(fir(x, 540 + rf() * 14, h, { seed: x + 2000, tone: "#3F6E70", dark: "#3F6E70", snow: "#7CA7AC", detail: 0, w: 0.46 })); }
L.push(sheet([[-1000, 548], [-640, 530], [-300, 542], [-110, 556], [60, 552], [260, 540], [620, 530], [1000, 552]], "#6F9FA6", { rimO: 0.5 }));

piece("village", 0.24);
// MID: village at the end of the path
L.push(glow(5, 528, 260, 120, 0.8));
L.push(chapel(38, 566, 46), house(-62, 568, 46, 30, { wall: "#6F9182", roof: C.forest600 }), house(-14, 562, 36, 26, { wall: C.champ300, roof: C.champ600, windows: 1, door: false }), house(82, 570, 44, 28, { wall: "#7E9F8C", roof: C.forest800 }), house(6, 577, 44, 30, { wall: C.sage300, roof: C.forest600 }), house(-104, 577, 38, 25, { wall: C.sage500, roof: C.forest800, windows: 1, door: false }), house(122, 579, 36, 24, { wall: C.sage300, roof: C.forest600, windows: 1, door: false }));
L.push(`<path d="M-52,526c-8,-14 7,-20 0,-36c-5,-10 5,-16 2,-26" stroke="${C.snow}" stroke-width="5" fill="none" opacity=".4" stroke-linecap="round" filter="url(#blur6)"/>`);
L.push(fir(-134, 584, 62, { seed: 5, tone: "#3E6F5A", detail: 1 }), fir(151, 586, 70, { seed: 9, tone: "#3E6F5A", detail: 1 }), fir(52, 582, 36, { seed: 4, tone: "#3E6F5A", detail: 1 }));

piece("forest", 0.35);
L.push(sheet([[-1000, 596], [-700, 566], [-420, 590], [-180, 582], [-20, 580], [150, 584], [400, 570], [720, 592], [1000, 572]], "#88B4BE", { rimO: 0.6 }));
const rm = rng(77);
for (const [c, n, big] of [[-930, 4, 1.1], [-690, 5, 1.25], [-400, 4, 0.95], [-222, 3, 0.72], [236, 3, 0.76], [420, 4, 1], [690, 5, 1.2], [930, 4, 1.1]])
  for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2), tall = 1 - Math.abs(o) * 0.2, h = 205 * big * (tall + rm() * 0.12); L.push(fir(c + o * 46 * big + rm() * 10, 612 + rm() * 24, h, { seed: c + k * 7 + 4000, tone: k % 2 ? "#33604F" : "#2A5445", dark: "#1C3F33", snow: "#A9CAD0", detail: 1, w: 0.46 + rm() * 0.08, snowAmount: 0.72 })); }
L.push(birch(-318, 640, 215, 3, "#B7D0CF"), birch(328, 644, 200, 6, "#B7D0CF"), birch(-560, 634, 240, 8, "#A9C6C6"), birch(566, 636, 230, 12, "#A9C6C6"));

piece("ground", 0.55);
// STAGE ground
L.push(`<linearGradient id="ground" x1="0" y1="600" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#A9CDD6"/><stop offset=".45" stop-color="#7FAFBD"/><stop offset="1" stop-color="#457484"/></linearGradient>`);
L.push(sheet([[-1000, 668], [-720, 640], [-430, 660], [-190, 628], [0, 618], [190, 630], [450, 664], [740, 640], [1000, 672]], "url(#ground)", { rimO: 0.8 }));
// Path: a recessed strip of warmer paper
const pl = [[-3, 584], [-20, 606], [18, 640], [62, 684], [40, 736], [-60, 800], [-150, 880], [-190, 1010]], pr = [[60, 1010], [44, 884], [78, 806], [140, 740], [140, 682], [66, 636], [16, 606], [13, 584]];
const pathD = curve(pl) + curve(pr).replace("M", "L") + "Z";
L.push(`<linearGradient id="pathG" x1="0" y1="584" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFE0AA"/><stop offset=".3" stop-color="#EBD9B8"/><stop offset=".62" stop-color="#C4D0C8"/><stop offset="1" stop-color="#7FA6AE"/></linearGradient><linearGradient id="edge" x1="0" y1="584" x2="0" y2="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFF3DC" stop-opacity=".9"/><stop offset="1" stop-color="#E8F4F6" stop-opacity=".12"/></linearGradient><clipPath id="pc"><path d="${pathD}"/></clipPath><path d="${pathD}" fill="url(#pathG)"/><g clip-path="url(#pc)"><path d="${curve(pl)}" fill="none" stroke="#3F6C76" stroke-width="16" opacity=".42" filter="url(#blur6)"/></g><path d="${curve(pr)}" fill="none" stroke="url(#edge)" stroke-width="2.5"/>`);
const rs = rng(5); for (let i = 0; i < 13; i++) { const t = i / 13, y = 990 - t * 330, w = 13 * (1 - t * 0.72), cx = y > 800 ? -60 + (900 - y) * 0.3 : y > 735 ? 5 + (800 - y) * 1.25 : 92 - Math.max(0, 700 - y) * 0.75; L.push(`<g transform="translate(${cx + (i % 2 ? 1 : -1) * w * 0.9} ${y}) rotate(${12 - t * 20})" fill="#3F6D7A" opacity=".6"><ellipse rx="${w * 0.42}" ry="${w * 0.3}"/><circle cx="${-w * 0.35}" cy="${-w * 0.45}" r="${w * 0.13}"/><circle cy="${-w * 0.55}" r="${w * 0.14}"/><circle cx="${w * 0.35}" cy="${-w * 0.45}" r="${w * 0.13}"/></g>`); }
for (const [x, y, s] of [[-24, 610, 13], [34, 616, 15], [-6, 640, 20], [92, 646, 24], [28, 690, 32], [166, 700, 40]]) L.push(pathLamp(x, y, s));

// Trees on the stage, framing the opening
const T = (x, b, h, seed, o = {}) => fir(x, b, h, { seed, tone: "#3C6D55", dark: "#1D3F30", snow: "#CFE4EA", snowAmount: 0.86, ...o });
L.push(T(-505, 742, 330, 31), T(-352, 722, 250, 32, { w: 0.46 }), T(560, 748, 350, 33), T(362, 728, 270, 34, { w: 0.46 }), T(-820, 770, 400, 35), T(860, 772, 420, 36), T(-655, 800, 300, 37, { w: 0.56 }), T(715, 812, 280, 38, { w: 0.56 }));

piece("lantern", 0.6);
pieces.at(-1).live = true; // its glows are drawn by the browser, so they can flicker
// STAGE: stump, crook lantern, envelope
L.push(glow(-70, 850, 330, 96, 1), glow(-120, 872, 150, 36, 0.8), glow(-134, 648, 190, 190, 0.95));
L.push(`<g transform="translate(-42 0)"><path d="M-166,892C-158,770 -164,660 -160,590C-158,548 -96,540 -92,588" stroke="${C.woodDark}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-167,892C-160,770 -166,660 -162,590C-160,556 -130,548 -112,556" stroke="#8B6A3C" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M-164,596C-160,556 -108,540 -91,574C-104,558 -144,560 -156,594Z" fill="${C.snow}"/>
<g filter="url(#sNear)"><path d="M-92,588V612" stroke="${C.champ600}" stroke-width="3"/><path d="M-112,628H-72L-76,684H-108Z" fill="#FFE7B8"/><path d="M-92,676c-9,-8 -7,-20 0,-31c7,11 9,23 0,31Z" fill="${C.amber400}"/><path d="M-92,675c-4,-5 -3,-11 0,-17c3,6 4,12 0,17Z" fill="#FFF6DF"/><path d="M-112,628L-108,684M-72,628L-76,684M-92,628V640" stroke="${C.wood}" stroke-width="4"/><path d="M-120,630Q-92,600 -64,630Z" fill="${C.wood}"/><path d="M-119,628Q-92,594 -65,628Q-92,614 -119,628Z" fill="${C.snow}"/><rect x="-115" y="682" width="46" height="8" rx="3" fill="${C.wood}"/></g></g>`);
piece("stump", 0.6);
L.push(`<g><ellipse cx="14" cy="882" rx="122" ry="17" fill="#24464A" opacity=".5" filter="url(#blur6)"/>
<linearGradient id="bark" x1="0" x2="1"><stop offset="0" stop-color="#A97F47"/><stop offset=".35" stop-color="#7A5A32"/><stop offset="1" stop-color="${C.woodDark}"/></linearGradient>
<path d="M-84,798C-82,836 -90,862 -108,880C-84,884 -70,876 -58,884C-36,890 -18,880 2,887C24,892 44,880 62,885C78,888 92,880 110,882C94,862 86,836 88,798Z" fill="url(#bark)"/>
<path d="M-58,820c4,20 -2,40 -8,54M-22,824c-2,22 3,36 0,54M22,826c4,18 -2,34 2,52M58,820c-2,22 5,36 12,52" stroke="${C.woodDark}" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>
<path d="M-98,800C-104,776 -62,764 2,764C66,764 108,776 101,801C96,818 82,808 72,816C62,828 48,812 34,818C18,828 4,814 -14,819C-32,828 -44,812 -58,818C-74,826 -92,818 -98,800Z" fill="${C.snow}" filter="url(#sNear)"/><path d="M101,801C96,818 82,808 72,816C62,828 48,812 34,818C50,806 82,800 98,784Z" fill="${C.ice500}" opacity=".45"/><path d="M-94,790C-80,772 -40,768 -10,767C-30,784 -66,790 -94,790Z" fill="${C.amber200}" opacity=".6"/></g>`);
// The envelope in parts, back to front, so it can open.
const part = (name, body, extra = {}) => { piece(name, 0.6); Object.assign(pieces.at(-1), { group: "envelope", ...extra }); L.push(body.startsWith("<!--raw-->") ? body : `<g transform="translate(2 723) rotate(-5) scale(.82)">${body}</g>`); };
part("envelope", `<!--raw--><ellipse cx="8" cy="774" rx="78" ry="8" fill="#24464A" opacity=".4" filter="url(#blur6)"/>${glow(4, 714, 230, 180, 0.8)}<g transform="translate(2 723) rotate(-5) scale(.82)"><linearGradient id="env" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8D6B2"/><stop offset="1" stop-color="#CDB78D"/></linearGradient><g filter="url(#sDeep)"><rect x="-104" y="-68" width="208" height="138" rx="5" fill="url(#env)"/></g></g>`, { live: true });
part("flap-open", `<g filter="url(#sNear)"><path d="M-102,-66H102Q104,-68 101,-71L7,-150Q0,-156 -7,-150L-101,-71Q-104,-68 -102,-66Z" fill="#DCC9A2"/></g><path d="M-86,-72H86L5,-140Q0,-144 -5,-140Z" fill="none" stroke="${C.champ600}" stroke-opacity=".5" stroke-width="1.6"/>`, { off: true });
part("card", `<g filter="url(#sNear)"><rect x="-92" y="-60" width="184" height="122" rx="3" fill="${C.cream}"/></g><rect x="-84" y="-52" width="168" height="106" rx="2" fill="none" stroke="${C.champ300}" stroke-width="2"/><path d="${star(0, -22, 15)}" fill="${C.amber400}"/><path d="${star(-32, -20, 6)}${star(32, -20, 6)}" fill="${C.champ300}"/>`, { off: true });
part("pocket", `<linearGradient id="pk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFAEF"/><stop offset="1" stop-color="#E9D9BB"/></linearGradient><path d="M-104,-64L-8,14L-104,68Z" fill="#F4E7CD"/><path d="M104,-64L8,14L104,68Z" fill="#E2CFA9"/><path d="M-101,70L-6,-4Q0,-8 6,-4L101,70Z" fill="#F8ECD5" filter="url(#sNear)"/><path d="M-90,62L0,-6L90,62" fill="none" stroke="${C.champ300}" stroke-width="1.6"/>`);
part("flap", `<linearGradient id="flap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8EA"/><stop offset="1" stop-color="#F3E3C4"/></linearGradient><g filter="url(#sNear)"><path d="M-102,-68H102Q104,-66 101,-62L7,22Q0,28 -7,22L-101,-62Q-104,-66 -102,-68Z" fill="url(#flap)"/></g><path d="M-88,-61H88L5,12Q0,16 -5,12Z" fill="none" stroke="${C.champ600}" stroke-opacity=".6" stroke-width="1.6"/>`);
const seal = `<path d="M0,-5C10,-7 21,1 21,12C24,22 13,33 2,32C-10,35 -22,25 -20,13C-23,3 -11,-7 0,-5Z" fill="#C98A34"/><circle cy="13" r="14.5" fill="#DDA048"/><path d="${star(0, 13.5, 10)}" fill="#FFE2AC"/>`;
const crack = "L2,-10L-3,2L4,10L-2,20L3,40";
part("seal-left", `<clipPath id="sl"><path d="M-40,-10${crack}L-40,40Z"/></clipPath><g filter="url(#sNear)"><g clip-path="url(#sl)">${seal}</g></g>`);
part("seal-right", `<clipPath id="sr"><path d="M40,-10${crack}L40,40Z"/></clipPath><g filter="url(#sNear)"><g clip-path="url(#sr)">${seal}</g></g>`);
piece("drift", 0.6);
L.push(`<path d="${curve([[-90, 796], [-78, 781], [-52, 777], [-26, 783], [4, 776], [34, 770], [62, 768], [84, 775], [94, 789], [80, 801], [44, 806], [0, 805], [-44, 808], [-80, 805], [-90, 796]])}Z" fill="${C.snow}"/><path d="${curve([[-84, 794], [-74, 784], [-50, 780], [-26, 786], [-44, 794], [-66, 798], [-84, 794]])}Z" fill="${C.amber200}" opacity=".5"/>`);
piece("fox", 0.6);
L.push(fox(143, 882, 0.83));
pieces.at(-1).actor = [143, 882, 0.83]; // in the site the fox is jointed and drawn separately

piece("front", 1);
// FRONT: dark sheets and framing firs
L.push(sheet([[-1000, 850], [-780, 868], [-520, 838], [-320, 892], [-140, 938], [60, 950], [240, 924], [420, 866], [640, 850], [820, 880], [1000, 846]], "#2E5C66", { rim: C.ice300, rimO: 0.5 }));
const F = (x, b, h, seed, w = 0.6) => fir(x, b, h, { seed, tone: "#1E4334", dark: "#0F271D", snow: "#6F9AA3", w, snowAmount: 0.7 });
L.push(F(-505, 1040, 520, 51), F(520, 1050, 470, 52), F(-890, 1060, 720, 53, 0.56), F(905, 1060, 700, 54, 0.56), F(-262, 1062, 210, 55, 0.8), F(292, 1070, 230, 56, 0.8));
L.push(sheet([[-1000, 944], [-700, 926], [-420, 956], [-200, 974], [0, 984], [220, 970], [460, 944], [740, 922], [1000, 950]], "#12302F", { rim: C.ice500, rimO: 0.45 }));

piece("air", 0);
// AIR
const avoid = (x, y) => (Math.abs(x) < 215 && y > 130 && y < 320) || (x > 90 && x < 260 && y > 700 && y < 890) || Math.hypot(x, y - 716) < 95;
L.push(snowfall(210, 11, { max: 3.6, avoid }), `<g filter="url(#blur6)">${snowfall(16, 14, { min: 7, max: 13, o: 0.55, avoid })}</g>`);
L.push(`<radialGradient id="vig" cx=".5" cy=".56" r=".75"><stop offset=".5" stop-color="#07140E" stop-opacity="0"/><stop offset="1" stop-color="#07140E" stop-opacity=".5"/></radialGradient><rect x="-1000" width="2000" height="1000" fill="url(#vig)"/>`, grain(0.5));

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex"><title>Scene 1 still</title><link rel="icon" href="data:,"><style>
@font-face{font-family:Almendra;src:url(fonts/Almendra-Regular.ttf)}@font-face{font-family:Almendra;font-weight:700;src:url(fonts/Almendra-Bold.ttf)}
@font-face{font-family:"Alegreya Sans";src:url(fonts/AlegreyaSans-Regular.ttf)}@font-face{font-family:"Alegreya Sans";font-weight:500;src:url(fonts/AlegreyaSans-Medium.ttf)}
*{box-sizing:border-box;margin:0}html,body{height:100%;background:${C.forest950};overflow:hidden}svg.world{position:fixed;inset:0;width:100%;height:100%;display:block}
.say{position:fixed;left:50%;top:16.5vh;transform:translateX(-50%);width:min(88vw,34rem);text-align:center;color:${C.snow};text-wrap:balance}
.say h1{font:700 clamp(2.75rem,1.9rem + 3.4vw,4.5rem)/1.05 Almendra,serif}.say p{margin-top:.5rem;font:400 clamp(1.3rem,1.15rem + .55vw,1.65rem)/1.4 "Alegreya Sans",sans-serif}
.sound{position:fixed;top:max(16px,env(safe-area-inset-top));right:16px;width:48px;height:52px;border:0;padding:0;background:none;cursor:pointer}.sound:focus-visible{outline:3px solid ${C.amber400};outline-offset:2px}
.open{position:fixed;left:50%;bottom:20.5vh;width:23vh;height:16vh;transform:translateX(-50%);background:none;border:0;cursor:pointer}.open:focus-visible{outline:3px solid ${C.amber400};outline-offset:4px;border-radius:8px}
</style></head><body><main>${svg(pieces.filter((p) => !p.off).flatMap((p) => p.parts).join("\n"), 'class="world" aria-hidden="true"')}
<div class="say"><h1>Psst...</h1><p>Someone left a little something for you.</p></div>
<button class="open" aria-label="Open the envelope"></button>
<button class="sound" aria-label="Turn sound on"><svg viewBox="0 0 48 52" aria-hidden="true"><path d="M24 0V9" stroke="${C.champ300}" stroke-width="1.5"/><path d="M8 8H40L43 14 41 47 24 50 6 47 5 14Z" fill="${C.champ300}"/><circle cx="24" cy="13" r="2.4" fill="#17353A"/><path d="M14 26h5l7-6v20l-7-6h-5Z" fill="#1B3A2C"/><path d="M31 26l6 8M37 26l-6 8" stroke="#1B3A2C" stroke-width="2.4" stroke-linecap="round"/></svg></button></main></body></html>`;
if (process.argv[1]?.endsWith("scene-1.mjs")) writeFileSync(new URL("./scene-1.html", import.meta.url), html);
if (process.argv[1]?.endsWith("scene-1.mjs")) console.log("scene-1.html", (html.length / 1024).toFixed(0) + " KB");
