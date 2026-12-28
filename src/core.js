import { BRANCHES } from './data.js';
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const bs = n => 'Bs ' + (Math.round(n * 10) / 10).toLocaleString('es-BO', { minimumFractionDigits: n % 1 ? 2 : 0 });
export const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '');
export const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const P = new Map(); export let ALL = [];
export async function loadCatalog() { ALL = (await (await fetch('/data/catalogo.json')).json()).filter(p => !p.off); ALL.forEach(p => { p.k = norm(p.n + ' ' + p.a + ' ' + (p.s || []).join(' ')); P.set(p.id, p); }); return ALL; }
export const thumb = (p, cls = '') => p.im ? `<span class="sp own ${cls}" role="img" aria-label="${esc(p.n)}" style="background-image:url(/foto/${p.id}?v=${p.im})"></span>` : p.i < 0 ? `<span class="ph ${cls}">Foto en camino</span>` : `<span class="sp ${cls}" role="img" aria-label="${esc(p.n)}" style="background-image:url(/img/s/${p.i >> 4}.webp);background-position:${(p.i % 4) * 100 / 3}% ${((p.i % 16) >> 2) * 100 / 3}%"></span>`;
export const slug = p => `/producto/${p.id}-${norm(p.n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
export const cost = p => (p.w ? `<s>${bs(p.w)}</s> ` : '') + bs(p.p);
export const wa = (num, text) => `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
export const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${({
  bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', send: '<path d="M4 12 20 4l-5 16-3.5-6.5L4 12Z"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', menu: '<path d="M4 8h16M4 16h16"/>', chat: '<path d="M4 5h16v11H11l-5 4v-4H4V5Z"/>', pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>', trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
  wa: '<path d="M4.5 19.5 5.6 16A8 8 0 1 1 8.700 18.800L4.500 19.500Z"/><path d="M9.200 8.600c-.4 2.700 3 6.200 5.900 6l.7-1.700-2-1-.9.9c-1-.4-1.800-1.200-2.200-2.200l.9-.9-.9-2-1.500.9Z"/>' })[n]}</svg>`;
// Santa Cruz is UTC-4 all year
export function status(b) {
  if (!b.hours) return { open: null, text: 'Consultá el horario por WhatsApp' };
  const d = new Date(Date.now() - 4 * 36e5), day = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes(), f = x => { x %= 1440; const h = Math.floor(x / 60); return `${String(h).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
  const y = b.hours[(day + 6) % 7], t = b.hours[day];
  if (y[1] > 1440 && m < y[1] - 1440) return { open: true, text: `Abierto hasta las ${f(y[1])}` };
  if (m >= t[0] && m < t[1]) return { open: true, text: `Abierto hasta las ${f(t[1])}` };
  return { open: false, text: m < t[0] ? `Abre hoy a las ${f(t[0])}` : `Abre mañana a las ${f(b.hours[(day + 1) % 7][0])}` };
}
export function search(q, pool = ALL) {
  const w = norm(q).split(/\s+/).filter(Boolean).map(x => x.length > 4 ? x.replace(/(es|s)$/, '') : x); if (!w.length) return pool;
  return pool.map(p => { let s = 0; for (const x of w) { const i = p.k.indexOf(x); if (i < 0) return null; s += i === 0 ? 3 : p.k[i - 1] === ' ' ? 2 : .5; } return [s, p]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
// Focus-trapped layers shared by cart, product, builder and menu
let stack = [];
export function openLayer(el, onClose) {
  if (stack.some(s => s.el === el)) return; const back = document.activeElement; stack.push({ el, back, onClose }); el.hidden = false; el.inert = false; void el.offsetWidth; el.classList.add('on'); document.documentElement.classList.add('locked'); window.__lenis?.stop(); setTimeout(() => (el.querySelector('[data-focus]') || el.querySelector('button,a,input'))?.focus({ preventScroll: true }), 60);
}
export function closeLayer(el) { const i = stack.findIndex(s => s.el === el); if (i < 0) return; const [s] = stack.splice(i, 1); el.classList.remove('on'); el.inert = true; setTimeout(() => { if (!el.classList.contains('on')) el.hidden = true; }, 480); if (!stack.length) { document.documentElement.classList.remove('locked'); window.__lenis?.start(); } s.back?.focus?.({ preventScroll: true }); s.onClose?.(); }
addEventListener('keydown', e => { const s = stack.at(-1); if (!s) return; if (e.key === 'Escape' && !s.el.dataset.strict) closeLayer(s.el); if (e.key === 'Tab') { const f = $$('button,a[href],input,select,textarea', s.el).filter(x => !x.disabled && x.offsetParent); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } } });
addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c) closeLayer(c.closest('.layer')); });
export const branch = id => BRANCHES.find(b => b.id === id) || BRANCHES[0];
