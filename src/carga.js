// Loading screen: the real logo fills with drink as the page loads, then the drink pours over the screen and becomes the page.
// Same choreography as the film in motion/carga. Markup and first-paint styles live in index.html and styles.css.
import { $, reduced } from './core.js';
import { gsap } from 'gsap';
const el = $('#carga'), on = $('#carga .on'), foam = $('#carga .foam'), bubbles = [...document.querySelectorAll('#carga .bub')], sea = $('#carga .sea path');
const S = { v: .07, a: 1.6, t: 0 }; let goal = .22, alive = true, done; const t0 = performance.now(), full = new Promise(r => done = r);
let seen = false; try { seen = !!sessionStorage.getItem('dl-in'); sessionStorage.setItem('dl-in', 1); } catch { /* private mode */ } const least = seen ? 500 : 1700;
// Two waves of different length: the surface never looks like a repeated pattern. x and result in 0..100.
const wave = (x, t, a) => Math.sin(x * .085 + t * 3.1) * a + Math.sin(x * .21 - t * 4.3) * a * .42;
function fill(v, t, a) { const y = 104 - v * 110; let top = '', line = ''; for (let x = 0; x <= 100; x += 4) { const q = (y + wave(x, t, a)).toFixed(2); top += `${x}% ${q}%,`; line += `${x ? 'L' : 'M'}${x} ${q}`; } on.style.clipPath = `polygon(${top}100% 101%,0 101%)`; foam.setAttribute('d', line); return y; }
const bub = (t, y) => bubbles.forEach((b, i) => { const life = (t * (.34 + i % 4 * .07) + i * .37) % 1, from = 101, yy = from - (from - y - 3) * life; b.setAttribute('cx', (6 + i * 8.3 % 90 + Math.sin(t * 2 + i * 2) * 1.1).toFixed(2)); b.setAttribute('cy', yy.toFixed(2)); b.setAttribute('opacity', life < .86 && y < 92 ? .75 : 0); });
function tick() {
  if (!alive) return; const s = (performance.now() - t0) / 1000, max = Math.min(goal, s * 1000 / least); S.v += (max - S.v) * .085; S.t = s; S.a = 1.1 + Math.min(3.4, Math.abs(max - S.v) * 16); const y = fill(S.v, s, S.a); bub(s, y);
  if (goal >= 1 && S.v > .985) { alive = false; fill(1.06, s, 0); bubbles.forEach(b => b.setAttribute('opacity', 0)); done(); return; } requestAnimationFrame(tick);
}
if (el) { el.classList.add('js'); if (reduced) { on.style.clipPath = 'none'; done(); } else requestAnimationFrame(tick); }
export const step = v => { goal = Math.max(goal, v); };
export const filled = () => { goal = 1; return full; };
// When it is full the bottle pops: the logo jumps once and drops fly out of the neck.
function pop() {
  const g = gsap.timeline(); document.querySelectorAll('#carga .logo-l>i').forEach((d, i) => { const a = -1.57 + (i - 6.2) * .19 + (i % 3 - 1) * .07, v = 150 + i * 37 % 110, x = Math.cos(a) * v, y = Math.sin(a) * v; g.set(d, { opacity: 1, scale: .55 + i * 5 % 7 * .13 }, 0).to(d, { x, duration: .8, ease: 'none' }, 0).to(d, { keyframes: { y: [0, y * .78, y, y * .8, y * .1] }, duration: .8, ease: 'none' }, 0).to(d, { scale: 0, duration: .25 }, .55); }); return g;
}
const jump = () => gsap.timeline().add(pop(), .13).to('#carga .logo-l', { scaleY: .93, scaleX: 1.04, y: 6, duration: .13, ease: 'power2.in' }).to('#carga .logo-l', { scaleY: 1.03, scaleX: .985, y: -16, duration: .2, ease: 'power3.out' }).to('#carga .logo-l', { scale: 1, y: 0, duration: .34, ease: 'power2.inOut' }, .33);
function rise(o) { let d = 'M0 100'; for (let x = 0; x <= 100; x += 4) d += `L${x} ${(o.y + wave(x, o.t, o.a)).toFixed(2)}`; d += 'L100 100Z'; sea.setAttribute('d', d); }
// Pours `color` over everything, runs `under` while the screen is covered, and leaves the page in view.
export function pour(color, under, seamless) {
  if (reduced || !el) { under(); el?.remove(); return Promise.resolve(); }
  el.hidden = false; el.classList.add('leaving'); sea.setAttribute('fill', color); const o = { y: 112, a: 8, t: 0 };
  return new Promise(res => { let ok = false; const under1 = () => { if (!ok) { ok = true; el.dataset.open = 1; under(); el.style.background = 'none'; $('#carga .logo-l')?.remove(); $('#carga .law')?.remove(); } }, end = () => { clearTimeout(safe); under1(); el.remove(); res(); }, safe = setTimeout(end, 4000);
    const g = gsap.timeline({ onComplete: end }); if (!el.classList.contains('bare')) g.add(jump()); g.to(o, { y: -14, a: 4, t: 2.2, duration: .8, ease: 'power2.inOut', onUpdate: () => rise(o) }, el.classList.contains('bare') ? 0 : .42).add(under1);
    if (seamless) g.to(el, { opacity: 0, duration: .3, ease: 'power1.out' }, '+=.06'); else g.to(el, { yPercent: -112, duration: .6, ease: 'power3.inOut' }, '+=.08'); });
}
// On a first visit the age question appears under the same logo, so the loader steps aside without a cut.
export function handOver() { if (!el) return; if (!reduced) jump(); setTimeout(() => { el.hidden = true; el.classList.add('bare'); el.style.background = 'none'; $('#carga .logo-l')?.remove(); $('#carga .law')?.remove(); }, reduced ? 0 : 950); }
