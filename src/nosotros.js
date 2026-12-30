import { $, $$, ALL, P, bs, esc, reduced, slug } from './core.js';
import { ORIGINS } from './data.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { brindis } from './brindis.js';
// Who is in the family picture, left to right: product and height against the tallest.
const FAMILY = [[57614, .9], [72919, .7], [57711, 1], [59395, .92], [59211, .68], [57653, .96], [73222, .8], [61861, 1], [66325, .7]], SHELF = [[57785, 73222, 58137, 57653, 59211, 57614, 66326, 61861, 73227, 59467, 69992], [59395, 72919, 57711, 62591, 57774, 73179, 57655, 66325, 73221, 77449, 62483]];
let sea = null;
let built = false, wc = -1; const S = { y: 560, t: 0, on: false };
export async function initNosotros() {
  $('#no-n').textContent = ALL.length;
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
export function showNosotros() { sea?.show(); if (built) return; built = true; const have = i => P.has(i) && !P.get(i).x; sea = brindis($('.n-hero'), FAMILY.filter(f => have(f[0])), () => { gsap.fromTo('.n-hero h1 span', { scaleX: .45 }, { scaleX: 1, duration: 1.1, ease: 'expo.out', stagger: .12, clearProps: 'transform' }); gsap.fromTo('.n-sun', { yPercent: 100 }, { yPercent: 0, duration: 1.3, ease: 'expo.out', delay: .1 }); }); sea.show(); $$('.shelf').forEach((s, i) => { const h = SHELF[i].filter(have).map(id => `<img src="/img/cut/${id}.webp" alt="" loading="lazy">`).join(''); s.innerHTML = `<div>${h}${h}</div>`; }); lens(.5, .56); if ($('#no-steps').children.length) motion(); }
// The magnifying glass: u and v say which point of the bottle it looks at.
function lens(u, v) { const i = $('.lupa img'), l = $('.lupa i'), b = $('.lupa b'), w = i.clientWidth, h = i.clientHeight, r = l.clientWidth / 2, Z = 2; if (!w) return; l.style.transform = `translate(${i.offsetLeft + u * w - r}px,${i.offsetTop + v * h - r}px)`; b.style.backgroundImage = `url(${i.getAttribute('src')})`; b.style.backgroundSize = `${w * Z}px ${h * Z}px`; b.style.backgroundPosition = `${b.clientWidth / 2 - u * w * Z}px ${b.clientHeight / 2 - v * h * Z}px`; }
// The bottle fills as the story is read.
function motion() {
  if (reduced) { S.y = 150; surf(); $$('#no-steps li').forEach(l => l.classList.add('on')); $('.lupa img').addEventListener('load', () => lens(.5, .56)); return; }
  surf(); gsap.to(S, { y: 150, ease: 'none', scrollTrigger: { trigger: '#no-steps', start: 'top 60%', end: 'bottom 60%', scrub: .5, onToggle: s => S.on = s.isActive } });
  new IntersectionObserver(x => S.on = x.at(-1).isIntersecting).observe($('.n-story')); gsap.ticker.add((t, dt) => { if (S.on && !$('#nosotros').hidden) { S.t += dt * .0022; surf(); } });
  $$('#no-steps li').forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 68%', end: 'bottom 35%', toggleClass: 'on' }));
  $$('#no-steps b').forEach(b => gsap.fromTo(b, { fontStretch: '50%' }, { fontStretch: '100%', ease: 'none', scrollTrigger: { trigger: b, start: 'top 95%', end: 'top 50%', scrub: .4 } }));
  // The drink climbs into the next part as you scroll.
  ScrollTrigger.create({ trigger: '.n-hero', start: 'top top', end: 'bottom top', onUpdate: s => sea.level(s.progress) });
  const go = (trigger, start, end, o = {}) => ({ trigger, start, end, scrub: .4, ...o });
  gsap.fromTo('.m-in img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: go('.m-in', 'top bottom', 'bottom top') }); $$('.m-in h2 span').forEach((s, i) => gsap.fromTo(s, { xPercent: i ? 60 : -60 }, { xPercent: 0, ease: 'none', scrollTrigger: go('.m-in', 'top bottom', 'top 12%') }));
  const L = { u: .5, v: .06 }; let mine = false; gsap.timeline({ onUpdate: () => mine || lens(L.u, L.v), scrollTrigger: go('.m-cal', 'top 70%', 'bottom 45%') }).to(L, { v: .5, duration: 1, ease: 'none' }).to(L, { u: .3, v: .6, duration: .5, ease: 'none' }).to(L, { u: .7, v: .66, duration: .7, ease: 'none' });
  const box = $('.lupa'), im = $('.lupa img'); box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mine = true; const r = im.getBoundingClientRect(); lens(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))); }); box.addEventListener('pointerleave', () => mine = false); im.addEventListener('load', () => lens(L.u, L.v)); addEventListener('resize', () => lens(L.u, L.v));
  const C = { n: 0 }; gsap.to(C, { n: ALL.length, duration: 1.6, ease: 'expo.out', onUpdate: () => $('#no-n').textContent = Math.round(C.n), scrollTrigger: { trigger: '.m-var', start: 'top 45%', toggleActions: 'play none none reset' } });
  $$('.shelf > div').forEach((d, i) => gsap.fromTo(d, { xPercent: i ? -46 : 0 }, { xPercent: i ? -4 : -42, ease: 'none', scrollTrigger: go('.m-var', 'top bottom', '+=230%') }));
  gsap.timeline({ scrollTrigger: { trigger: '.m-res', start: 'top 45%', toggleActions: 'play none none reset' } }).fromTo('.carnet > div', { rotationY: -260, y: 260, rotation: 14 }, { rotationY: 0, y: 0, rotation: -5, duration: 1.15, ease: 'expo.out' }).fromTo('.carnet em', { scale: 3.4, opacity: 0, rotation: 30 }, { scale: 1, opacity: 1, rotation: -14, duration: .24, ease: 'power4.in' }, .8).to('.carnet > div', { scale: .95, rotation: -7, duration: .08, ease: 'power2.out' }, 1.04).to('.carnet > div', { scale: 1, rotation: -5, duration: .5, ease: 'back.out(3)' }, 1.12);
  gsap.fromTo('.n-end h2', { fontStretch: '50%' }, { fontStretch: '100%', ease: 'none', scrollTrigger: go('.n-end', 'top 90%', 'top 25%') }); ScrollTrigger.refresh();
}
