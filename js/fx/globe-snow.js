const { gsap } = globalThis;

// Snow inside the globe: shake() throws it up, then it whirls and settles.
export function globeSnow(canvas, { reduced }) {
  const g = canvas.getContext("2d"), size = canvas.width, R = size / 2;
  const flakes = Array.from({ length: 70 }, () => ({ x: (Math.random() - 0.5) * 1.5, y: 0.5 + Math.random() * 0.25, vx: 0, vy: 0, r: 1.6 + Math.random() * 3 }));
  let swirl = 0;
  function tick(time, delta) {
    const s = Math.min(delta, 40) / 1000;
    swirl *= 1 - s * 0.7;
    g.clearRect(0, 0, size, size); g.fillStyle = "#F6FAF9";
    for (const f of flakes) {
      f.vx += (-f.y * swirl * 5 - f.x * swirl * 7 - f.vx * 1.6) * s; f.vy += (f.x * swirl * 5 - f.y * swirl * 7 + 0.42 - f.vy * 1.6) * s;
      f.x += f.vx * s; f.y += f.vy * s;
      const d = Math.hypot(f.x, f.y);
      if (d > 0.93) { f.x *= 0.93 / d; f.y *= 0.93 / d; f.vx *= 0.4; f.vy *= 0.4; }
      const floor = 0.6 + f.x * f.x * 0.1;
      if (f.y > floor && swirl < 0.8) { f.y = floor; f.vx *= 0.8; f.vy = 0; }
      g.globalAlpha = f.y >= floor ? 0.5 : 0.95; g.beginPath(); g.arc(R + f.x * R, R + f.y * R, f.r, 0, 6.3); g.fill();
    }
  }
  if (!reduced()) gsap.ticker.add(tick);
  return { shake() { swirl = 3.4; for (const f of flakes) { f.vx += (Math.random() - 0.5) * 3; f.vy -= 1 + Math.random() * 2; } }, stop: () => gsap.ticker.remove(tick) };
}
