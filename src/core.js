import { BRANCHES } from './sucursales.js';
import { bs, norm, status } from './shared.js';
import { search as match } from './buscar.js';
export { bs, norm, status };
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// ALL is what the site shows. Tobacco lives apart in SMOKE: it is never searched, suggested or put on the home page.
export const P = new Map(); export let ALL = [], SMOKE = [], T = { legal: {}, card: false, zones: [], ratings: [], notice: '', tobacco: true, qr: '' };
export async function loadCatalog() {
  const get = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }), [L, t] = await Promise.all([get('/data/catalogo.json'), get('/data/tienda.json').catch(() => T)]);
  P.clear(); T = t; const on = L.filter(p => !p.off); on.forEach(p => P.set(p.id, p)); ALL = on.filter(p => p.a !== 'tabaco'); SMOKE = on.filter(p => p.a === 'tabaco'); return ALL;
}
export const pic = p => p.im ? `/foto/${p.id}?v=${p.im}` : p.i < 0 ? '' : `/img/b/${p.i}.webp`;
export const thumb = (p, cls = '') => p.im ? `<span class="sp own ${cls}" role="img" aria-label="${esc(p.n)}" style="background-image:url(/foto/${p.id}?v=${p.im})"></span>` : p.i < 0 ? `<span class="ph ${cls}">Foto en camino</span>` : `<span class="sp ${cls}" role="img" aria-label="${esc(p.n)}" style="background-image:url(/img/p/${p.i >> 4}.webp);background-position:${(p.i % 4) * 100 / 3}% ${((p.i % 16) >> 2) * 100 / 3}%"></span>`;
export const slug = p => `/producto/${p.id}-${norm(p.n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
export const cost = p => (p.w ? `<s>${bs(p.w)}</s> ` : '') + bs(p.p);
export const wa = (num, text) => `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
export const link = path => location.origin + path;
export const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${({
  bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', send: '<path d="M4 12 20 4l-5 16-3.5-6.500L4 12Z"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', chat: '<path d="M4 5h16v11H11l-5 4v-4H4V5Z"/>', pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>', trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>', again: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>', card: '<path d="M3.5 6h17v12h-17V6ZM3.500 10h17M7 14.500h4"/>', qr: '<path d="M4 4h6v6H4V4ZM14 4h6v6h-6V4ZM4 14h6v6H4v-6ZM14 14h2.500v2.500M20 14v6h-6v-2"/>', cash: '<path d="M3 7h18v10H3V7Z"/><circle cx="12" cy="12" r="2.400"/>',
  wa: '<path d="M4.5 19.5 5.6 16A8 8 0 1 1 8.700 18.800L4.500 19.500Z"/><path d="M9.200 8.600c-.4 2.700 3 6.200 5.900 6l.7-1.700-2-1-.9.9c-1-.4-1.800-1.200-2.200-2.200l.9-.9-.9-2-1.500.9Z"/>' })[n]}</svg>`;
export const search = (q, pool = ALL) => match(q, pool);
export const branch = id => BRANCHES.find(b => b.id === id) || BRANCHES[0];
// Anonymous counters: a number per day, no cookies and no identifiers.
export const count = (k, q) => { try { fetch('/api/ev', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ k, q }), keepalive: true }).catch(() => {}); } catch { /* never blocks a sale */ } };
// Focus-trapped layers shared by every panel
let stack = [];
export function openLayer(el, onClose) {
  if (stack.some(s => s.el === el)) return; const back = document.activeElement; stack.push({ el, back, onClose }); el.hidden = false; el.inert = false; void el.offsetWidth; el.classList.add('on'); document.documentElement.classList.add('locked'); window.__lenis?.stop(); setTimeout(() => (el.querySelector('[data-focus]') || el.querySelector('button,a,input'))?.focus({ preventScroll: true }), 60);
}
export function closeLayer(el) { const i = stack.findIndex(s => s.el === el); if (i < 0) return; const [s] = stack.splice(i, 1); el.classList.remove('on'); el.inert = true; setTimeout(() => { if (!el.classList.contains('on')) el.hidden = true; }, 480); if (!stack.length) { document.documentElement.classList.remove('locked'); window.__lenis?.start(); } if (s.back?.isConnected) s.back.focus?.({ preventScroll: true }); s.onClose?.(); }
addEventListener('keydown', e => { const s = stack.at(-1); if (!s) return; if (e.key === 'Escape' && !s.el.dataset.strict) closeLayer(s.el); if (e.key === 'Tab') { const f = $$('button,a[href],input,select,textarea,summary', s.el).filter(x => !x.disabled && x.offsetParent); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } } });
addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c) closeLayer(c.closest('.layer')); });
