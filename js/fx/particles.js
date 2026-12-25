const { gsap } = globalThis;
const SNOW = [246, 250, 249], GOLD = [255, 221, 163];

// One canvas owns every flake, star and spark.
// warm: 0 snow to 1 gold. still: 0 falling to 1 hanging in the sky as stars. speed: 1 is calm snow.
export function createSnow(canvas, { reduced }) {
  const g = canvas.getContext("2d");
  let w = 0, h = 0, flakes = [], sparks = [], running = false;
  const snow = { speed: 1, warm: 0, still: 0, start, stop, burst, get running() { return running; } };

  const flake = () => { const d = Math.random(); return { x: Math.random(), y: Math.random(), r: 0.8 + d * d * 2.6, v: 14 + d * 34, sway: Math.random() * 6.3, a: 0.35 + d * 0.5 }; };
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = w < 700 ? 40 : 90;
    while (flakes.length < n) flakes.push(flake());
    flakes.length = n;
    draw();
  }
  function draw() {
    g.clearRect(0, 0, w, h);
    const { warm, still } = snow;
    g.fillStyle = g.strokeStyle = `rgb(${SNOW.map((c, i) => Math.round(c + (GOLD[i] - c) * warm))})`;
    for (const f of flakes) {
      const x = f.x * w + Math.sin(f.sway) * 12 * (1 - still), y = f.y * h, r = f.r * (0.85 + snow.speed * 0.15);
      // As stars, only those in the sky remain, and they twinkle.
      g.globalAlpha = f.a * (1 - still * Math.min(1, Math.max(0, (f.y - 0.42) * 6))) * (1 - still * 0.35 * (1 + Math.sin(f.sway * 3)) * 0.8);
      g.beginPath(); g.arc(x, y, r * (1 - still * 0.35), 0, 6.3); g.fill();
      if (still > 0.4 && f.r > 1.9) { const k = r * 2.6 * still; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x - k, y); g.lineTo(x + k, y); g.moveTo(x, y - k); g.lineTo(x, y + k); g.stroke(); }
    }
    g.lineCap = "round";
    for (const s of sparks) { g.globalAlpha = Math.min(1, s.life * 1.4); g.strokeStyle = s.col; g.lineWidth = s.r; g.beginPath(); g.moveTo(s.x - s.vx * 0.05, s.y - s.vy * 0.05); g.lineTo(s.x, s.y); g.stroke(); }
    g.globalAlpha = 1;
  }
  // A paper firework at a place on the screen, in pixels.
  function burst(x, y, size = 1, col) {
    if (sparks.length > 500) return;
    const colours = col ? [col] : [["#FFDDA3", "#F4AE4E"], ["#CBE3EE", "#F6FAF9"], ["#E6CF9F", "#FFFFFF"]][Math.floor(Math.random() * 3)];
    const n = w < 700 ? 44 : 60;
    for (let i = 0; i < n; i++) { const ring = i % 3 ? 1 : 0.55, a = (i / n) * 6.283, v = (190 + Math.random() * 30) * ring * size; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.4 + Math.random() * 1.6, life: 1 + Math.random() * 0.35, col: colours[i % colours.length] }); }
    if (reduced()) { const own = sparks; for (const s of own) { s.x += s.vx * 0.35; s.y += s.vy * 0.35; } draw(); sparks = []; gsap.delayedCall(1.3, draw); }
  }
  function tick(time, delta) {
    if (reduced()) return;
    const s = Math.min(delta, 50) / 1000, pace = snow.speed * (1 - snow.still * 0.97);
    for (const f of flakes) { f.y += (f.v * pace * s) / h; f.sway += s * 0.6; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); } if (f.y < -0.03) f.y = 1; }
    if (sparks.length) { const drag = Math.exp(-1.5 * s); for (const p of sparks) { p.vx *= drag; p.vy = p.vy * drag + 42 * s; p.x += p.vx * s; p.y += p.vy * s; p.life -= s * 0.62; } sparks = sparks.filter((p) => p.life > 0); }
    draw();
  }
  function start() { if (!running) { running = true; gsap.ticker.add(tick); } }
  function stop() { running = false; gsap.ticker.remove(tick); }
  // For reduced motion: redraw when the mood changes.
  snow.redraw = draw;
  addEventListener("resize", resize);
  resize();
  return snow;
}
