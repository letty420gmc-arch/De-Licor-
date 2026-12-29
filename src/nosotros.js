import './paginas.css';
import { $, $$, ALL, P, bs, esc, reduced, slug } from './core.js';
import { ORIGINS } from './data.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
let built = false, wc = -1; const S = { y: 560, t: 0, on: false };
export async function initNosotros() {
  $('#no-n').textContent = `${ALL.length} productos nacionales e importados en línea.`;
  const L = ORIGINS.filter(o => P.has(o[1])), pick = i => {
    if (i === wc || !L[i]) return; wc = i; const [c, id, t] = L[i], p = P.get(id); $$('#w-list button').forEach((b, k) => b.setAttribute('aria-selected', k === i));
    $('#w-stage').innerHTML = `<img src="/img/cut/${id}.webp" alt="${esc(p.n)}"><div><h3>${esc(p.n)}</h3><p>${t}</p><a class="btn" href="${slug(p)}">Ver por ${bs(p.p)}</a></div>`;
    if (!reduced) gsap.fromTo('#w-stage img', { y: 70, rotation: 7, scale: .88 }, { y: 0, rotation: 0, scale: 1, duration: .75, ease: 'back.out(1.6)' });
  };
  $('#w-list').innerHTML = L.map(([c], i) => `<button role="tab" data-w="${i}">${c}</button>`).join(''); const h = e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.w); }; $('#w-list').onclick = h; $('#w-list').addEventListener('focusin', h); if (matchMedia('(hover:hover)').matches) $('#w-list').addEventListener('pointerover', h); pick(L.length - 1);
  try { const s = await (await fetch('/data/sitio.json')).json(); $('#no-lead').textContent = s.lead; $('#no-mis').textContent = s.mission; $('#no-steps').innerHTML = s.steps.map(x => `<li><b>${esc(x.y)}</b><h2>${esc(x.t)}</h2><p>${esc(x.d)}</p></li>`).join(''); } catch { $('.n-story').hidden = true; }
  if (built) { motion(); }
}
const surf = () => { let d = `M0 560V${S.y}`; for (let x = 0; x <= 200; x += 10) d += `L${x} ${(S.y + Math.sin(x * .045 + S.t) * 7 + Math.sin(x * .09 - S.t * 1.4) * 3).toFixed(1)}`; $('#no-liq').setAttribute('d', d + 'V560Z'); };
export function showNosotros() { if (built) return; built = true; if ($('#no-steps').children.length) motion(); }
// The bottle fills as the story is read.
function motion() {
  if (reduced) { S.y = 150; surf(); $$('#no-steps li').forEach(l => l.classList.add('on')); return; }
  surf(); gsap.to(S, { y: 150, ease: 'none', scrollTrigger: { trigger: '#no-steps', start: 'top 60%', end: 'bottom 60%', scrub: .5, onToggle: s => S.on = s.isActive } });
  new IntersectionObserver(x => S.on = x.at(-1).isIntersecting).observe($('.n-story')); gsap.ticker.add((t, dt) => { if (S.on && !$('#nosotros').hidden) { S.t += dt * .0022; surf(); } });
  $$('#no-steps li').forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 68%', end: 'bottom 35%', toggleClass: 'on' }));
  $$('#no-steps b').forEach(b => gsap.fromTo(b, { fontStretch: '50%' }, { fontStretch: '100%', ease: 'none', scrollTrigger: { trigger: b, start: 'top 95%', end: 'top 50%', scrub: .4 } }));
  gsap.fromTo('.n-mis img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.n-mis', start: 'top bottom', end: 'bottom top', scrub: true } }); ScrollTrigger.refresh();
}
