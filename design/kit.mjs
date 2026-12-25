// Papercut drawing kit. World units: 1000 tall, x centred on 0. Pure functions returning SVG strings.
export const C = {
  forest950: "#0D1F17", forest800: "#1B3A2C", forest600: "#2F5B45", sage500: "#86A38A", sage300: "#BFD0BC",
  snow: "#F6FAF9", ice300: "#CBE3EE", ice500: "#7DB0C8", champ300: "#E6CF9F", champ600: "#8A6A2F",
  amber400: "#F4AE4E", amber200: "#FFDDA3", midnight: "#141D3D", wood: "#5A4324", woodDark: "#3A2B18", cream: "#FBF3E3",
};
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const f = (n) => +n.toFixed(1);
const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, "0")).join("");

export const defs = () => `
<filter id="sNear" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="2" dy="4" stdDeviation="3.5" flood-color="#07140E" flood-opacity=".42"/></filter>
<filter id="sTier" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="2" dy="5" stdDeviation="4" flood-color="#07140E" flood-opacity=".5"/></filter>
<filter id="sLayer" x="-5%" y="-15%" width="110%" height="130%"><feDropShadow dx="5" dy="-3" stdDeviation="11" flood-color="#07140E" flood-opacity=".42"/></filter>
<filter id="sDeep" x="-30%" y="-40%" width="160%" height="190%"><feDropShadow dx="6" dy="9" stdDeviation="16" flood-color="#050F0B" flood-opacity=".6"/></filter>
<filter id="blur6" x="-1000" y="-200" width="2000" height="1400" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .9 0 0 0 -.28"/></filter>
<filter id="fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035 .16" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 .55 0 0 -.2"/></filter>
<filter id="paper" x="-1000" y="0" width="2000" height="1000" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" values=".9 0 0 0 .05  .9 0 0 0 .05  .9 0 0 0 .05  0 0 0 0 .15" result="g"/><feBlend in="g" in2="SourceGraphic" mode="overlay" result="b"/><feComposite in="b" in2="SourceAlpha" operator="in"/></filter>
<radialGradient id="lamp"><stop offset="0" stop-color="#FFE9BF" stop-opacity=".95"/><stop offset=".18" stop-color="${C.amber200}" stop-opacity=".55"/><stop offset=".5" stop-color="${C.amber400}" stop-opacity=".18"/><stop offset="1" stop-color="${C.amber400}" stop-opacity="0"/></radialGradient>
<radialGradient id="moonGlow"><stop offset="0" stop-color="${C.ice300}" stop-opacity=".5"/><stop offset="1" stop-color="${C.ice300}" stop-opacity="0"/></radialGradient>`;

export const glow = (x, y, rx, ry = rx, o = 1, id = "lamp") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})" opacity="${o}"/>`;

// Smooth closed or open curve through points.
export function curve(p) {
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], e = p[i + 2] ?? c;
    d += `C${f(b[0] + (c[0] - a[0]) / 6)},${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)},${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])},${f(c[1])}`;
  }
  return d;
}
// Sheet of paper with a drawn top edge, a lit rim and a shadow on whatever is behind.
export function sheet(points, fill, { rim = "#fff", rimO = 0.35, bottom = 1040, filter = "sLayer" } = {}) {
  const top = curve(points), l = points[0][0], r = points.at(-1)[0];
  return `<g filter="url(#${filter})"><path d="${top}L${r},${bottom}L${l},${bottom}Z" fill="${fill}"/><path d="${top}" fill="none" stroke="${rim}" stroke-opacity="${rimO}" stroke-width="2"/></g>`;
}

const q = (a, b, c, t) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c;
// Layered fir. detail 0 = flat haze silhouette, 1 = mid, 2 = full.
export function fir(x, base, h, { seed = 1, tone = C.forest600, dark = C.forest800, snow = C.snow, detail = 2, w = 0.5, snowAmount = 1, tiers } = {}) {
  const r = rng(seed), n = tiers ?? (detail === 0 ? 4 : 5 + (r() > 0.5 ? 1 : 0));
  const lean = (r() - 0.5) * h * 0.02;
  let out = `<path d="M${f(x - h * 0.022)},${f(base)}L${f(x - h * 0.016)},${f(base - h * 0.2)}L${f(x + h * 0.016)},${f(base - h * 0.2)}L${f(x + h * 0.022)},${f(base)}Z" fill="${detail ? C.woodDark : dark}"/>`;
  for (let i = 0; i < n; i++) {
    const u = i / n, by = base - h * (0.07 + 0.78 * u ** 0.94), hw = (h * w / 2) * (1 - u * 0.8) * (0.93 + r() * 0.14);
    const ay = Math.max(by - h * (0.36 - u * 0.09), base - h), cx = x + lean * i, rx = hw * (0.95 + r() * 0.1), lx = hw * (0.95 + r() * 0.1);
    const k = detail === 0 ? 4 : 5 + Math.round(r() * 2);
    const sag = hw * 0.16;
    let d = `M${f(cx)},${f(ay)}Q${f(cx + rx * 0.3)},${f(lerp(ay, by, 0.62))} ${f(cx + rx)},${f(by)}`;
    for (let s = 0; s < k; s++) {
      const t1 = (s + 1) / k, tm = (s + 0.5) / k, px = lerp(cx + rx, cx - lx, t1), mx = lerp(cx + rx, cx - lx, tm);
      const py = by + Math.sin(Math.PI * t1) * sag, my = by + Math.sin(Math.PI * tm) * sag + (hw / k) * (0.75 + r() * 0.35);
      d += `Q${f(mx)},${f(my)} ${f(px)},${f(s === k - 1 ? by : py)}`;
    }
    d += `Q${f(cx - lx * 0.3)},${f(lerp(ay, by, 0.62))} ${f(cx)},${f(ay)}Z`;
    const fill = mix(dark, tone, detail === 0 ? 1 : 0.35 + 0.65 * u);
    let g = `<path d="${d}" fill="${fill}"/>`;
    if (detail > 0) {
      // shaded right half
      g += `<path d="M${f(cx)},${f(ay)}Q${f(cx + rx * 0.3)},${f(lerp(ay, by, 0.62))} ${f(cx + rx)},${f(by)}Q${f(cx + rx * 0.5)},${f(by + sag)} ${f(cx + rx * 0.12)},${f(by + sag)}Q${f(cx + rx * 0.16)},${f(lerp(ay, by, 0.6))} ${f(cx)},${f(ay)}Z" fill="${C.forest950}" opacity=".26"/>`;
    }
    if (snowAmount > 0) {
      const tl = 0.93 * snowAmount, tr = 0.66 * snowAmount;
      const L = (t) => [q(cx, cx - lx * 0.3, cx - lx, t), q(ay, lerp(ay, by, 0.62), by, t)], R = (t) => [q(cx, cx + rx * 0.3, cx + rx, t), q(ay, lerp(ay, by, 0.62), by, t)];
      const [x1, y1] = L(tl), [x2, y2] = R(tr);
      let s = `M${f(cx)},${f(ay - 1)}Q${f(q(cx, cx - lx * 0.3, cx - lx, tl / 2) - lx * 0.02)},${f(lerp(ay, y1, 0.62))} ${f(x1)},${f(y1)}`;
      const m = detail === 0 ? 2 : 4;
      for (let j = 0; j < m; j++) {
        const t1 = (j + 1) / m, tm = (j + 0.5) / m, inset = (t) => -Math.sin(Math.PI * t) * (by - ay) * 0.16;
        s += `Q${f(lerp(x1, x2, tm))},${f(lerp(y1, y2, tm) + inset(tm) + (hw / m) * (0.5 + r() * 0.5))} ${f(lerp(x1, x2, t1))},${f(lerp(y1, y2, t1) + (j === m - 1 ? 0 : inset(t1)))}`;
      }
      s += `Q${f(q(cx, cx + rx * 0.3, cx + rx, tr / 2))},${f(lerp(ay, y2, 0.6))} ${f(cx)},${f(ay - 1)}Z`;
      g += `<path d="${s}" fill="${snow}"/>`;
      if (detail > 1) g += `<path d="M${f(cx)},${f(ay)}Q${f(cx + rx * 0.26)},${f(lerp(ay, y2, 0.6))} ${f(x2)},${f(y2)}L${f(lerp(x1, x2, 0.62))},${f(lerp(y1, y2, 0.62) - (by - ay) * 0.1)}Z" fill="${C.ice500}" opacity=".32"/>`;
    }
    out += detail === 2 ? `<g filter="url(#sTier)">${g}</g>` : g;
  }
  return `<g>${out}</g>`;
}
// Bare paper birch with a few snow-laden twigs.
export function birch(x, base, h, seed = 1, col = C.sage300, o = 1) {
  const r = rng(seed); let d = "", s = "";
  const top = x + (r() - 0.5) * h * 0.12;
  d += `<path d="M${f(x - h * 0.016)},${base}Q${f(x)},${f(base - h * 0.5)} ${f(top)},${f(base - h)}Q${f(x + h * 0.012)},${f(base - h * 0.5)} ${f(x + h * 0.02)},${base}Z" fill="${col}"/>`;
  for (let i = 0; i < 9; i++) {
    const u = 0.35 + i * 0.065, sx = lerp(x, top, u), sy = base - h * u, dir = i % 2 ? 1 : -1, L = h * (0.26 - u * 0.15);
    d += `<path d="M${f(sx)},${f(sy)}q${f(dir * L * 0.5)},${f(-L * 0.25)} ${f(dir * L)},${f(-L * (0.7 + r() * 0.4))}" stroke="${col}" stroke-width="${f(h * 0.007 * (1.4 - u))}" fill="none" stroke-linecap="round"/>`;
  }
  for (let i = 0; i < 6; i++) s += `<path d="M${f(x - h * 0.012)},${f(base - h * (0.1 + i * 0.12))}h${f(h * 0.014)}" stroke="${C.forest950}" stroke-width="2.4" opacity=".55"/>`;
  return `<g opacity="${o}">${d}${s}</g>`;
}

export function house(x, base, w, h, { wall = C.sage500, roof = C.forest800, snow = C.snow, lit = true, chimney = true, windows = 2, door = true } = {}) {
  const rh = h * 0.62, ov = w * 0.13, win = lit ? C.amber200 : "#20363B", t = base - h;
  let g = lit ? glow(x, base - h * 0.4, w * 1.2, h * 1.1, 0.5) : "";
  if (chimney) g += `<path d="M${f(x + w * 0.2)},${f(t - rh * 0.1)}V${f(t - rh * 0.95)}h${f(w * 0.13)}V${f(t)}Z" fill="${mix(wall, C.forest950, 0.45)}"/><rect x="${f(x + w * 0.18)}" y="${f(t - rh * 1.02)}" width="${f(w * 0.17)}" height="${f(h * 0.09)}" rx="${f(h * 0.04)}" fill="${snow}"/>`;
  g += `<path d="M${f(x - w / 2)},${base}V${f(t)}L${x},${f(t - rh * 0.8)}L${f(x + w / 2)},${f(t)}V${base}Z" fill="${wall}"/><path d="M${x},${f(t - rh * 0.8)}L${f(x + w / 2)},${f(t)}V${base}H${x}Z" fill="${C.forest950}" opacity=".16"/>`;
  g += `<path d="M${f(x - w / 2 - ov)},${f(t + h * 0.1)}L${x},${f(t - rh)}L${f(x + w / 2 + ov)},${f(t + h * 0.1)}L${f(x + w / 2 + ov * 0.4)},${f(t + h * 0.17)}L${x},${f(t - rh * 0.74)}L${f(x - w / 2 - ov * 0.4)},${f(t + h * 0.17)}Z" fill="${roof}"/>`;
  g += `<path d="M${f(x - w / 2 - ov * 1.1)},${f(t + h * 0.1)}Q${f(x - w * 0.2)},${f(t - rh * 0.72)} ${x},${f(t - rh * 1.08)}Q${f(x + w * 0.2)},${f(t - rh * 0.72)} ${f(x + w / 2 + ov * 1.1)},${f(t + h * 0.1)}Q${f(x + w * 0.3)},${f(t - rh * 0.22)} ${x},${f(t - rh * 0.84)}Q${f(x - w * 0.3)},${f(t - rh * 0.22)} ${f(x - w / 2 - ov * 1.1)},${f(t + h * 0.1)}Z" fill="${snow}"/>`;
  const ww = w * 0.2, wh = h * 0.3, wy = base - h * 0.68;
  const pane = (cx) => `<rect x="${f(cx - ww / 2)}" y="${f(wy)}" width="${f(ww)}" height="${f(wh)}" rx="${f(ww * 0.12)}" fill="${win}"/><path d="M${f(cx)},${f(wy)}v${f(wh)}M${f(cx - ww / 2)},${f(wy + wh / 2)}h${f(ww)}" stroke="${mix(wall, C.forest950, 0.5)}" stroke-width="${f(w * 0.022)}"/>`;
  if (windows === 2) g += pane(x - w * 0.27) + pane(x + w * 0.27); else if (windows === 1) g += pane(x);
  if (door) g += `<path d="M${f(x - w * 0.09)},${base}v${f(-h * 0.42)}a${f(w * 0.09)},${f(w * 0.09)} 0 0 1 ${f(w * 0.18)},0v${f(h * 0.42)}Z" fill="${mix(roof, C.forest950, 0.3)}"/>`;
  return `<g>${g}</g>`;
}
export function chapel(x, base, s) {
  return `<g>${glow(x, base - s * 0.5, s, s, 0.4)}<path d="M${x - s * 0.17},${base}V${base - s * 0.85}h${s * 0.34}V${base}Z" fill="${C.sage300}"/><path d="M${x},${base}V${base - s * 0.85}h${s * 0.17}V${base}Z" fill="${C.forest950}" opacity=".16"/><path d="M${x - s * 0.22},${base - s * 0.82}L${x},${base - s * 1.5}L${x + s * 0.22},${base - s * 0.82}Z" fill="${C.snow}"/><path d="M${x},${base - s * 1.5}L${x + s * 0.22},${base - s * 0.82}H${x + s * 0.05}Z" fill="${C.ice500}" opacity=".4"/><path d="${star(x, base - s * 1.58, s * 0.09)}" fill="${C.champ300}"/><path d="M${x - s * 0.055},${base - s * 0.5}v${-s * 0.16}a${s * 0.055},${s * 0.055} 0 0 1 ${s * 0.11},0v${s * 0.16}Z" fill="${C.amber200}"/></g>`;
}
export function star(x, y, r, n = 5, inner = 0.45, rot = 0) {
  let d = "";
  for (let i = 0; i < n * 2; i++) { const a = (Math.PI * i) / n - Math.PI / 2 + rot, k = i % 2 ? r * inner : r; d += `${i ? "L" : "M"}${f(x + Math.cos(a) * k)},${f(y + Math.sin(a) * k)}`; }
  return d + "Z";
}
export function pathLamp(x, base, s, o = 1) {
  return `<g opacity="${o}"><ellipse cx="${x}" cy="${f(base + s * 0.02)}" rx="${f(s * 0.95)}" ry="${f(s * 0.24)}" fill="url(#lamp)" opacity=".85"/>${glow(x, f(base - s * 0.82), f(s * 0.8), f(s * 0.8), 0.9)}
<path d="M${x},${base}V${f(base - s * 0.62)}" stroke="${C.woodDark}" stroke-width="${f(s * 0.07)}" stroke-linecap="round"/><rect x="${f(x - s * 0.13)}" y="${f(base - s * 0.98)}" width="${f(s * 0.26)}" height="${f(s * 0.34)}" rx="${f(s * 0.05)}" fill="#FFE3AE" stroke="${C.woodDark}" stroke-width="${f(s * 0.045)}"/>
<path d="M${f(x - s * 0.21)},${f(base - s * 0.96)}Q${x},${f(base - s * 1.3)} ${f(x + s * 0.21)},${f(base - s * 0.96)}Z" fill="${C.snow}"/></g>`;
}
const A = "#E08F37", A2 = "#C2702A", K = "#33251A";
export function foxHead(eyes = "open") {
  const e = eyes === "open" ? `<ellipse cx="-17" cy="-128" rx="4.6" ry="5.6" fill="${K}"/><ellipse cx="17" cy="-128" rx="4.6" ry="5.6" fill="${K}"/><circle cx="-18.6" cy="-130" r="1.6" fill="#fff"/><circle cx="15.4" cy="-130" r="1.6" fill="#fff"/>` : `<path d="${eyes === "happy" ? "M-23,-125Q-17,-134 -11,-125M11,-125Q17,-134 23,-125" : "M-23,-129Q-17,-122 -11,-129M11,-129Q17,-122 23,-129"}" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `<g filter="url(#sNear)">
<path d="M-45,-181C-30,-176 -20,-164 -13,-156Q0,-160 13,-156C20,-164 30,-176 45,-181C52,-160 51,-138 47,-126C36,-104 16,-92 0,-86C-16,-92 -36,-104 -47,-126C-51,-138 -52,-160 -45,-181Z" fill="${A}"/>
<path d="M-41,-172C-32,-167 -26,-160 -22,-153C-30,-150 -37,-145 -41,-139C-44,-150 -44,-162 -41,-172ZM41,-172C32,-167 26,-160 22,-153C30,-150 37,-145 41,-139C44,-150 44,-162 41,-172Z" fill="${K}"/>
<path d="M-48,-125C-34,-131 -20,-126 -13,-114C-8,-106 -5,-98 0,-86C-16,-92 -37,-104 -48,-125ZM48,-125C34,-131 20,-126 13,-114C8,-106 5,-98 0,-86C16,-92 37,-104 48,-125Z" fill="${C.cream}"/></g>
${e}<path d="M-6,-95Q0,-99 6,-95Q4,-87 0,-86Q-4,-87 -6,-95Z" fill="${K}"/>`;
}
export const foxBack = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-14" cy="2" rx="78" ry="9" fill="#0B1A20" opacity=".45" filter="url(#blur6)"/><g filter="url(#sNear)"><path d="M-37,0C-52,-36 -34,-92 0,-98C34,-92 52,-36 37,0Q0,7 -37,0Z" fill="${A}"/><path d="M8,-97C36,-88 52,-36 37,0Q26,3 16,4C32,-30 28,-68 8,-97Z" fill="${A2}" opacity=".6"/></g><g filter="url(#sNear)"><path d="M-45,-176C-30,-171 -20,-160 -13,-153Q0,-157 13,-153C20,-160 30,-171 45,-176C52,-156 52,-132 45,-114C34,-88 -34,-88 -45,-114C-52,-132 -52,-156 -45,-176Z" fill="${A}"/><path d="M-42,-169C-35,-165 -30,-160 -26,-155C-32,-152 -38,-147 -42,-141ZM42,-169C35,-165 30,-160 26,-155C32,-152 38,-147 42,-141Z" fill="${A2}"/></g><g filter="url(#sNear)"><path d="M-33,-100Q0,-84 33,-100Q38,-91 33,-84Q0,-67 -33,-84Q-38,-91 -33,-100Z" fill="${C.sage500}"/></g><g filter="url(#sNear)"><path d="M14,-2C-30,14 -88,-4 -88,-52C-88,-82 -62,-92 -52,-74C-46,-60 -50,-40 -16,-32C8,-28 26,-22 22,-10C20,-5 18,-3 14,-2Z" fill="${A2}"/><path d="M-88,-52C-88,-82 -62,-92 -52,-74C-49,-67 -49,-60 -48,-54C-56,-62 -62,-54 -69,-60C-75,-52 -80,-58 -88,-52Z" fill="${C.cream}"/><path d="M-76,-44C-72,-20 -42,-8 -8,-10" stroke="${A}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".5"/></g></g>`;
export const foxAsleep = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="88" ry="9" fill="#24464A" opacity=".45" filter="url(#blur6)"/><g filter="url(#sNear)"><path d="M-50,0C-70,-44 -34,-82 16,-76C64,-70 92,-34 78,0Z" fill="${A}"/></g><g transform="translate(-36 78) rotate(-14 0 -92) scale(.92)">${foxHead("closed")}</g><g filter="url(#sNear)"><path d="M84,-14C92,10 30,16 -34,6C-52,2 -56,-14 -40,-18C0,-10 40,-14 62,-34Z" fill="${A2}"/><path d="M-34,6C-52,2 -56,-14 -40,-18C-28,-16 -20,-15 -12,-14C-18,-8 -10,-4 -16,2C-8,4 -10,8 -12,9Z" fill="${C.cream}"/></g></g>`;
export const foxPeek = (x, y, s = 1, eyes = "open") => `<g transform="translate(${x} ${y}) scale(${s})"><g transform="translate(0 100)">${foxHead(eyes)}</g></g>`;
// Companion. Origin: ground between the front paws. About 175 units tall at scale 1.
export function fox(x, y, s = 1, { flip = false, tilt = -6, eyes = "open" } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
<ellipse cx="14" cy="1" rx="74" ry="9" fill="#24464A" opacity=".45" filter="url(#blur6)"/>
<g filter="url(#sNear)"><path d="M14,-4C62,6 104,-22 98,-70C94,-104 66,-122 50,-104C40,-92 54,-80 56,-64C58,-44 40,-34 14,-30Z" fill="${A2}"/><path d="M98,-70C94,-104 66,-122 50,-104C43,-96 48,-87 53,-77C62,-84 66,-76 74,-82C80,-74 88,-78 98,-70Z" fill="${C.cream}"/><path d="M22,-12C58,-6 88,-30 84,-64" stroke="${A}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".55"/></g>
<g filter="url(#sNear)"><path d="M-36,0C-50,-36 -32,-90 0,-96C32,-90 50,-36 36,0Q0,7 -36,0Z" fill="${A}"/><path d="M8,-95C36,-86 50,-36 36,0Q26,3 16,4C32,-30 28,-68 8,-95Z" fill="${A2}" opacity=".75"/>
<path d="M-17,-90C-27,-62 -16,-36 0,-26C16,-36 27,-62 17,-90Z" fill="${C.cream}"/><path d="M-19,2C-23,-16 -19,-34 -11,-42C-4,-32 -3,-14 -4,2Q-12,5 -19,2ZM19,2C23,-16 19,-34 11,-42C4,-32 3,-14 4,2Q12,5 19,2Z" fill="${K}"/></g>
<g transform="rotate(${tilt} 0 -92)">${foxHead(eyes)}</g>
<g filter="url(#sNear)"><path d="M-31,-93Q0,-75 31,-93Q36,-84 31,-77Q0,-60 -31,-77Q-36,-84 -31,-93Z" fill="${C.sage500}"/><path d="M-22,-76L-32,-42L-24,-44L-19,-38L-13,-42L-8,-69Z" fill="${C.sage500}"/><path d="M-30,-51L-11,-49M-28,-58L-10,-56" stroke="${C.snow}" stroke-width="2.6" opacity=".85"/></g></g>`;
}
export function snowfall(n, seed, { x0 = -1000, x1 = 1000, y1 = 1000, min = 1.2, max = 4, o = 0.9, avoid = () => false } = {}) {
  const r = rng(seed); let s = "";
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = r() * y1, k = r(); if (avoid(x, y)) continue; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(lerp(min, max, k * k))}" opacity="${f(o * (0.35 + 0.65 * r()))}"/>`; }
  return `<g fill="${C.snow}">${s}</g>`;
}
export const grain = (o = 0.5) => `<rect x="-1000" y="0" width="2000" height="1000" filter="url(#grain)" opacity="${o}" style="mix-blend-mode:overlay"/><rect x="-1000" y="0" width="2000" height="1000" filter="url(#fibre)" opacity="${o * 0.22}" style="mix-blend-mode:soft-light"/>`;
export const svg = (body, attrs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1000 0 2000 1000" preserveAspectRatio="xMidYMax slice" ${attrs}><defs>${defs()}</defs>${body}</svg>`;

// ---- Props shared by several scenes ----
export function tree(x, base, h, { seed = 7, lit = 1, tone = "#3C6D55", dark = "#1D3F30", topper = true, balls = 22 } = {}) {
  const r = rng(seed + 99); let o = lit ? glow(x, base - h * 0.45, h * 0.6, h * 0.62, 0.5 * lit) : "";
  o += fir(x, base, h, { seed, tone, dark, snow: "#D5E7EC", w: 0.66, snowAmount: 0.5, tiers: 6 });
  for (let i = 0; i < balls; i++) { const u = 0.08 + (i / balls) * 0.74, hw = h * 0.29 * (1 - u * 0.95), px = x + (r() * 2 - 1) * hw, py = base - h * (0.08 + u * 0.84), k = i % 4; o += `${lit ? glow(px, py, h * 0.035, h * 0.035, lit) : ""}<circle cx="${f(px)}" cy="${f(py)}" r="${f(h * (k ? 0.0085 : 0.014))}" fill="${[C.champ300, C.amber200, C.ice300, C.amber400][k]}"/>`; }
  if (topper) o += `${glow(x, base - h * 1.01, h * 0.14, h * 0.14, 1)}<path d="${star(x, base - h * 1.01, h * 0.05)}" fill="${C.champ300}" filter="url(#sNear)"/>`;
  return o;
}
export function present(x, base, w, h, { box = C.forest600, ribbon = C.champ300, open = false } = {}) {
  let g = `<rect x="${f(x - w / 2)}" y="${f(base - h)}" width="${w}" height="${h}" rx="3" fill="${box}"/><rect x="${x}" y="${f(base - h)}" width="${f(w / 2)}" height="${h}" fill="${C.forest950}" opacity=".2"/><rect x="${f(x - w * 0.07)}" y="${f(base - h)}" width="${f(w * 0.14)}" height="${h}" fill="${ribbon}"/>`;
  const lid = `<rect x="${f(x - w * 0.55)}" y="${f(base - h * 1.2)}" width="${f(w * 1.1)}" height="${f(h * 0.24)}" rx="3" fill="${mix(box, C.snow, 0.12)}"/><rect x="${f(x - w * 0.07)}" y="${f(base - h * 1.2)}" width="${f(w * 0.14)}" height="${f(h * 0.24)}" fill="${ribbon}"/><path d="M${x},${f(base - h * 1.2)}c${f(-w * 0.34)},${f(-h * 0.42)} ${f(-w * 0.34)},${f(h * 0.06)} 0,0c${f(w * 0.34)},${f(-h * 0.42)} ${f(w * 0.34)},${f(h * 0.06)} 0,0Z" fill="${ribbon}"/>`;
  return `<g filter="url(#sNear)">${g}${open ? `<g transform="translate(${f(w * 0.72)} ${f(h * 0.75)}) rotate(24 ${x} ${f(base - h)})">${lid}</g>` : lid}</g>`;
}
export function globe(x, y, r, inside = "") {
  return `<g>${glow(x, y, r * 1.9, r * 1.9, 0.55)}<g filter="url(#sNear)"><path d="M${f(x - r * 0.72)},${f(y + r * 0.72)}h${f(r * 1.44)}l${f(r * 0.16)},${f(r * 0.46)}h${f(-r * 1.76)}Z" fill="${C.champ600}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#3B6F7A"/></g><path d="M${f(x - r * 0.95)},${f(y + r * 0.3)}A${r},${r} 0 0 0 ${f(x + r * 0.95)},${f(y + r * 0.3)}Q${x},${f(y + r * 0.02)} ${f(x - r * 0.95)},${f(y + r * 0.3)}Z" fill="${C.snow}"/>${inside}<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.ice300}" stroke-width="${f(r * 0.05)}"/><path d="M${f(x - r * 0.72)},${f(y - r * 0.2)}A${f(r * 0.76)},${f(r * 0.76)} 0 0 1 ${f(x - r * 0.16)},${f(y - r * 0.74)}" stroke="#fff" stroke-width="${f(r * 0.09)}" fill="none" stroke-linecap="round" opacity=".75"/></g>`;
}
export const snowman = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" ><g filter="url(#sNear)"><circle cy="-30" r="34" fill="${C.snow}"/><circle cy="-80" r="24" fill="${C.snow}"/></g><path d="M6,-104A24,24 0 0 1 6,-57M10,-64A34,34 0 0 1 14,1" fill="none" stroke="${C.ice500}" stroke-width="9" opacity=".4"/><path d="M-22,-66Q0,-54 22,-66L23,-57Q0,-45 -23,-57Z" fill="${C.forest600}"/><circle cx="-8" cy="-85" r="2.6" fill="#33251A"/><circle cx="8" cy="-85" r="2.6" fill="#33251A"/><path d="M0,-80L-17,-75L0,-74Z" fill="${C.amber400}"/><path d="M-20,-100H20V-105H12V-124H-12V-105H-20Z" fill="${C.forest800}"/><path d="M-12,-109H12" stroke="${C.champ300}" stroke-width="4"/></g>`;
export function burst(x, y, r, col = C.champ300, seed = 1) {
  const k = rng(seed), n = 16; let s = "";
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, R = r * (0.85 + k() * 0.25), px = Math.cos(a), py = Math.sin(a); s += `<path d="M${f(x + px * r * 0.25)},${f(y + py * r * 0.25)}L${f(x + px * R)},${f(y + py * R)}" stroke="${col}" stroke-width="${f(r * 0.028)}" stroke-linecap="round" stroke-dasharray="${f(r * 0.13)} ${f(r * 0.07)}"/><circle cx="${f(x + px * R * 1.08)}" cy="${f(y + py * R * 1.08)}" r="${f(r * 0.035)}" fill="${C.snow}"/>`; }
  return glow(x, y, r * 1.3, r * 1.3, 0.6) + s;
}

// ---- Milestone 4: skies, jointed characters, and things that change ----
export function opening(rx, ry, cy, fill, seed, bumps) {
  const r = rng(seed), p = [];
  for (let i = 0; i < bumps; i++) { const a = (i / bumps) * Math.PI * 2, k = 1 + (i % 2 ? 0.045 : -0.045) + (r() - 0.5) * 0.05; p.push([Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  p.push(p[0], p[1]);
  const d = curve(p);
  return `<g filter="url(#sDeep)"><path fill-rule="evenodd" d="M-1100,-100H1100V1100H-1100Z${d}Z" fill="${fill}"/><path d="${d}" fill="none" stroke="${C.ice300}" stroke-opacity=".2" stroke-width="2"/></g>`;
}
export const hangingStar = (x, y, s) => `<path d="M${x},0V${y - s}" stroke="${C.champ300}" stroke-width="1" opacity=".45"/><path d="${star(x, y, s)}" fill="${C.champ300}" filter="url(#sNear)"/>`;

// The fox in parts, back to front, so it can blink, tilt its head and wave its tail.
export const foxParts = () => {
  const whole = fox(0, 0, 1, { tilt: 0 }), g = whole.split('<g filter="url(#sNear)">');
  const cut = (s) => '<g filter="url(#sNear)">' + s, close = (s) => { const open = (s.match(/<g[ >]/g) ?? []).length, shut = (s.match(/<\/g>/g) ?? []).length; return s + "</g>".repeat(Math.max(0, open - shut)); };
  const scarf = cut(g.at(-1)).replace(/<\/g>\s*<\/g>\s*$/, "</g>");
  return {
    shadow: `<ellipse cx="14" cy="1" rx="74" ry="9" fill="#24464A" opacity=".45" filter="url(#blur6)"/>`,
    tail: cut(g[1]).trim(),
    body: close(cut(g[2]).replace(/<g transform="rotate\([^>]*>\s*(<g>)?\s*$/, "")).trim(),
    "head-open": foxHead("open"), "head-happy": foxHead("happy"), "head-closed": foxHead("closed"), scarf,
  };
};
export const rabbit = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="1" rx="38" ry="6" fill="#24464A" opacity=".45" filter="url(#blur6)"/><g filter="url(#sNear)"><path d="M-24,-60C-34,-84 -36,-112 -24,-116C-12,-114 -12,-86 -12,-64ZM2,-64C2,-90 8,-116 20,-114C30,-108 22,-80 14,-58Z" fill="${C.cream}"/><path d="M-22,-68C-28,-86 -29,-102 -24,-106C-18,-102 -18,-86 -17,-70ZM7,-68C8,-88 13,-104 18,-104C22,-98 17,-80 12,-66Z" fill="#E5C9A6"/></g><g filter="url(#sNear)"><path d="M-24,0C-36,-26 -20,-48 6,-46C34,-44 44,-20 34,0Q4,6 -24,0Z" fill="${C.cream}"/><path d="M14,-45C34,-40 44,-20 34,0Q26,3 18,2C30,-16 28,-34 14,-45Z" fill="#D9C39C"/></g><circle cx="37" cy="-10" r="10" fill="${C.snow}" filter="url(#sNear)"/><g filter="url(#sNear)"><path d="M-36,-46C-36,-66 -20,-74 -6,-74C10,-74 22,-64 22,-48C22,-34 8,-28 -8,-28C-24,-28 -36,-34 -36,-46Z" fill="${C.cream}"/></g><circle cx="-22" cy="-52" r="3.6" fill="${K}"/><circle cx="7" cy="-52" r="3.6" fill="${K}"/><path d="M-11,-45h7l-3.5,4.5Z" fill="#C2702A"/><path d="M-22,-32Q-6,-22 16,-33L18,-25Q-6,-13 -24,-24Z" fill="${C.champ300}"/></g>`;
export const snowmanBody = (x, y, s) => snowman(x, y, s).replace(/<path d="M-20,-100H20.*?<\/g>$/, "</g>");
export const snowmanHat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sNear)"><path d="M-21,-99H21V-105H13V-126H-13V-105H-21Z" fill="${C.forest800}"/><path d="M-13,-109H13" stroke="${C.champ300}" stroke-width="5"/></g>`;

// Where a house's windows are, so the browser can light them. [x, y, w, h]
export const panes = (x, base, w, h, windows = 2) => (windows === 2 ? [x - w * 0.27, x + w * 0.27] : [x]).map((cx) => [cx - w * 0.1, base - h * 0.68, w * 0.2, h * 0.3].map(f));
// Bulbs that wind up a tree, lowest first. [x, y, r]
export function bulbs(x, base, h, seed, n) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => { const u = 0.1 + (i / (n - 1)) * 0.76, half = h * 0.3 * (1 - u) + h * 0.012; return [x + Math.sin(i * 2.15) * half * (0.62 + r() * 0.36), base - h * (0.06 + u * 0.86), h * 0.0095].map(f); });
}
export const rope = (x1, y1, x2, y2, sag, n) => ({
  svg: `<path d="M${x1},${y1}Q${(x1 + x2) / 2},${(y1 + y2) / 2 + sag * 2} ${x2},${y2}" fill="none" stroke="${C.woodDark}" stroke-width="2"/>`,
  bulbs: Array.from({ length: n }, (_, i) => { const t = (i + 0.7) / (n + 0.4); return [f(q(x1, (x1 + x2) / 2, x2, t)), f(q(y1, (y1 + y2) / 2 + sag * 2, y2, t) + 5), 3]; }),
});
