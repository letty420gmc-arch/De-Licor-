// The family on the About page: real bottles drop into the drink, splash and float. Move over it to make waves, tap a bottle to make it jump.
import { reduced } from './core.js';
const N = 72, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function brindis(box, ids, begin) {
  const fam = box.querySelector('.n-fam'), cv = box.querySelector('canvas'), g = cv.getContext('2d'), h = new Float32Array(N), v = new Float32Array(N);
  let fresh = false, W = 0, H = 0, top = 0, base = 0, rise = 0, on = false, run = 0, last = 0, B = [], D = [];
  const at = x => h[clamp(Math.round(x / W * (N - 1)), 0, N - 1)], push = (x, f, r = 3) => { const c = x / W * (N - 1); for (let i = Math.max(0, c - r | 0); i <= Math.min(N - 1, c + r); i++) v[i] += f * Math.exp(-((i - c) ** 2) / r); };
  const spray = (x, f, n) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - .5) * 1.7, s = f * (.55 + (i * 37 % 10) / 18); D.push({ x, y: 0, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 3 + i * 5 % 7 }); } };
  function size() {
    W = box.clientWidth; H = box.clientHeight; if (!W) return; const wide = W >= 900, n = wide ? 9 : W >= 600 ? 8 : 6, r = Math.min(devicePixelRatio || 1, 2);
    base = H * (wide ? .9 : .93); top = H * .3; cv.width = W * r; cv.height = (H - top) * r; cv.style.top = top + 'px'; cv.style.height = H - top + 'px'; g.setTransform(r, 0, 0, r, 0, 0);
    const room = base - (box.querySelector(wide ? 'h1' : '#no-lead').getBoundingClientRect().bottom - box.getBoundingClientRect().top) - (wide ? 24 : 12), tall = clamp(room, 90, H * .56), x0 = wide ? W * .35 : W * .02, span = wide ? W * .62 : W * .96;
    box.style.setProperty('--sea', H - base + 'px'); box.style.setProperty('--sun', Math.min(tall * .96, span / 2) + 'px'); box.style.setProperty('--sunx', x0 + span / 2 + 'px');
    // Widths follow the pictures, so nobody stands on top of a brother.
    const use = B.filter((b, i) => (b.el.hidden = i >= n, i < n)), sum = use.reduce((s, b) => s + b.k * b.q, 0), t = Math.min(tall, span * (wide ? 1.08 : 1) / sum); let x = x0 + (span - sum * t) / 2;
    for (const b of use) { const w = b.k * b.q * t; b.x = x + w / 2; b.t = b.k * t; x += w; b.el.style.height = b.t + 'px'; b.el.style.left = b.x + 'px'; b.el.style.top = base + 'px'; }
  }
  function draw() {
    for (const b of B) if (!b.el.hidden) b.el.style.transform = `translate(-50%,-93%) translateY(${(b.y - rise * .35).toFixed(1)}px) rotate(${b.a.toFixed(2)}deg)`;
    g.clearRect(0, 0, W, H); g.fillStyle = '#1438ad'; const y0 = base - rise - top; g.beginPath(); g.moveTo(0, H); for (let i = 0; i < N; i++) g.lineTo(i / (N - 1) * W, y0 + h[i]); g.lineTo(W, H); g.fill();
    for (const d of D) { g.beginPath(); g.arc(d.x, y0 + d.y, d.r, 0, 7); g.fill(); }
  }
  function step(t) {
    for (let i = 0; i < N; i++) v[i] += (((h[i - 1] ?? h[i]) + (h[i + 1] ?? h[i]) - 2 * h[i]) * 620 - h[i] * 16 - v[i] * 1.5) * t; for (let i = 0; i < N; i++) h[i] += v[i] * t;
    B.forEach((b, i) => {
      if (b.el.hidden || (b.wait -= t) > 0) return; const s = at(b.x) + Math.sin(run * 1.5 + i * 1.9) * 4;
      if (!b.wet) { b.v += 2700 * t; b.y += b.v * t; if (b.y >= s && b.v > 0) { b.wet = true; push(b.x, clamp(b.v * .3, 90, 420)); spray(b.x, clamp(b.v * .42, 160, 560), 9); b.v *= .22; b.w += (i % 2 ? 1 : -1) * 34; } }
      else { b.v += ((s - b.y) * 46 - b.v * 4.6) * t; b.y += b.v * t; const sl = (at(b.x + 40) - at(b.x - 40)) / 80 * 40; b.w += ((sl + Math.sin(run + i * 2.4) * 1.6 - b.a) * 34 - b.w * 3.2) * t; }
      b.a = clamp(b.a + b.w * t, -16, 16);
    });
    for (const d of D) { d.vy += 1500 * t; d.x += d.vx * t; d.y += d.vy * t; } D = D.filter(d => d.y < 30);
  }
  function tick(now) {
    if (!on) return; requestAnimationFrame(tick); const hold = document.getElementById('carga'); let dt = Math.min((now - last) / 1000, .05); last = now;
    if (hold && !hold.dataset.open) return draw(); if (fresh) { fresh = false; begin(); } for (; dt > 0; dt -= 1 / 120) { run += 1 / 120; step(1 / 120); } draw();
  }
  const play = x => { if (x && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else if (!x) on = false; };
  B = ids.map(([id, k], i) => { const el = new Image(); el.alt = ''; el.draggable = false; el.src = `/img/cut/${id}.webp`; const b = { el, k, q: .3, y: 0, v: 0, a: 0, w: 0, i }; el.onclick = () => { if (reduced || !b.wet) return; b.wet = false; b.v = -820; b.w = i % 2 ? 60 : -60; push(b.x, -150); spray(b.x, 330, 7); }; fam.append(el); return b; });
  const ready = Promise.all(B.map(b => b.el.decode().then(() => b.q = b.el.naturalWidth / b.el.naturalHeight).catch(() => b.dead = true))).then(() => { B = B.filter(b => !b.dead || b.el.remove()); });
  box.addEventListener('pointermove', e => { if (on && !reduced && W) { const r = box.getBoundingClientRect(); push(e.clientX - r.left, clamp(e.movementY + Math.abs(e.movementX) * .6, -26, 26), 4); } }, { passive: true });
  return {
    async show() { await ready; size(); D = []; h.fill(0); v.fill(0); B.forEach((b, i) => Object.assign(b, reduced ? { y: 0, a: 0, wet: true } : { y: -H * 1.05, v: 0, a: (i % 2 ? 9 : -9), w: 0, wet: false, wait: .25 + (i * 5 % B.length) * .13 })); fresh = true; draw(); if (!this.io) { this.io = new IntersectionObserver(x => play(x.at(-1).isIntersecting && !reduced)); this.io.observe(box); addEventListener('resize', () => { size(); draw(); }); } },
    level(p) { rise = p * H * .3; if (!on) draw(); },
  };
}
