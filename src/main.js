import '@fontsource-variable/anybody/standard.css';
import '@fontsource-variable/onest';
import './styles.css';
import { $, $$, ALL, P, SMOKE, T, bs, closeLayer, count, icon, loadCatalog, openLayer, status, store, wa } from './core.js';
import { AISLES, prune } from './data.js';
import { BRANCHES } from './sucursales.js';
import { add, badge, openCart, openPlace, where } from './pedido.js';
import { col, home } from './inicio.js';
import { initStore, paint, show, smoke, type, view } from './tienda.js';
import { list, stop, track } from './pedidos.js';
const root = document.documentElement;

/* ---------- pages: the shop is ready at once, the rest loads when it is opened ---------- */
const VIEWS = { home: '#home', tienda: '#store', tabaco: '#tabaco', pedidos: '#pedidos', pedido: '#pedido', armar: '#armar', nosotros: '#nosotros', eventos: '#eventos', sucursales: '#sucursales', privacidad: '#privacidad', terminos: '#terminos', nada: '#nada' };
const TITLES = { pedidos: 'Mis pedidos', pedido: 'Tu pedido', armar: 'Armá tu combo', nosotros: 'Nuestra historia', eventos: 'Bebidas para eventos', sucursales: 'Sucursales y horarios', privacidad: 'Privacidad', terminos: 'Condiciones de venta', tabaco: 'Tabaco', nada: 'No encontramos esa página' };
const once = {}, lazy = { armar: () => import('./armar.js').then(m => m.init()), nosotros: () => import('./nosotros.js').then(async m => { await m.initNosotros(); m.showNosotros(); }), eventos: () => import('./reservas.js'), sucursales: () => import('./paginas.css') };
let route = null, back = false, turn = 0; const spots = new Map(), at = () => location.pathname + location.search;
function parse() {
  const [a = '', b = ''] = location.pathname.split('/').filter(Boolean); if (!a) return { v: 'home' };
  if (a === 'tienda') return b === 'tabaco' ? { v: T.tobacco && SMOKE.length ? 'tabaco' : 'nada' } : b && !(b in AISLES) ? { v: 'nada' } : { v: 'tienda', b };
  if (a === 'producto') { const p = P.get(parseInt(b)); return !p ? { v: 'nada' } : p.a === 'tabaco' ? { v: 'tabaco' } : { v: 'producto', b: p.id }; }
  if (a === 'pedido') return /^[a-f0-9]{32}$/.test(b) ? { v: 'pedido', b } : { v: 'nada' }; return { v: a in VIEWS && !b && !['home', 'nada', 'tienda', 'tabaco'].includes(a) ? a : 'nada' };
}
let last = at(); const remember = () => { spots.set(last, scrollY); };
export function go(url) { remember(); const u = new URL(url, location.href); if (u.href !== location.href) history.pushState({ in: 1 }, '', url); last = at(); nav(); }
async function nav(first) {
  const { v, b } = parse(), my = ++turn, isBack = back; back = false;
  if (v === 'producto') { if (!route) await swap('tienda', P.get(b).a, true); const p = P.get(b); document.title = `${p.n} | De Licor Santa Cruz`; view(b, () => { if (parse().v !== 'producto') return; if (history.state?.in) history.back(); else { history.replaceState(null, '', '/tienda/' + p.a); last = at(); nav(); } }); return; }
  closeLayer($('#pv')); const same = route === v && v !== 'pedido'; await swap(v, b, first); if (my !== turn) return;
  const hash = location.hash.slice(1), spot = hash && document.getElementById(hash); if (spot) spot.scrollIntoView(); else if (isBack) scrollTo(0, spots.get(at()) || 0); else if (!same || !typing) scrollTo(0, 0);
  if (!first && !typing && !isBack) { const h = $(VIEWS[v] + ' h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
}
async function swap(v, b, first) {
  if (lazy[v] && !once[v]) { root.classList.add('busy'); try { await (once[v] = lazy[v]()); } catch (e) { delete once[v]; console.warn(e); } root.classList.remove('busy'); }
  if (v !== 'pedido') stop(); const sel = VIEWS[v]; for (const s of Object.values(VIEWS)) $(s).hidden = s !== sel; route = v; root.dataset.v = v; if (v !== 'tienda') $('#q').value = '';
  if (v === 'home') home(); if (v === 'tienda') show(b); if (v === 'tabaco') smoke(); if (v === 'pedidos') list(); if (v === 'pedido') track(b); if (v === 'sucursales') shops(); if (v === 'armar') dispatchEvent(new Event('armar'));
  document.title = v === 'home' ? 'De Licor Santa Cruz, supermercado de bebidas' : `${v === 'tienda' ? (b ? AISLES[b] : 'Tienda') : TITLES[v]} | De Licor Santa Cruz`;
  $('#back').hidden = v === 'home'; $('#q').placeholder = v === 'tienda' && b ? `Buscá en ${AISLES[b].toLowerCase()}` : 'Buscá marca, trago u ocasión'; $('#q-x').hidden = !$('#q').value;
  $$('#nav a,#tabs a,#aisles a,#menu-in a').forEach(a => a.pathname === location.pathname ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $('#t-pas').classList.toggle('on', v === 'tienda'); const c = $('#aisles [aria-current]'); if (c) $('#aisles').scrollLeft = c.offsetLeft - innerWidth / 2;
}
history.scrollRestoration = 'manual'; addEventListener('popstate', () => { spots.set(last, scrollY); last = at(); back = true; typing = false; nav(); }); addEventListener('go', e => go(e.detail));
function shops() {
  $('#s-list').innerHTML = BRANCHES.map(b => { const s = status(b); return `<article class="${s.open ? 'op' : ''}"><h3>${b.name}</h3><p class="st"><i></i>${s.text}</p><p>${b.addr}</p><div><a class="btn sm wa" target="_blank" rel="noopener" href="${wa(b.wa, `Hola DeLicor ${b.name}, vengo de la web y tengo una consulta.`)}">${icon('wa')}${b.wa.slice(3, 6)} ${b.wa.slice(6)}</a><a class="link" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${b.map}">Cómo llegar</a></div></article>`; }).join('');
}
const fees = () => { if (!T.zones.length) return; const t = T.zones.map(z => `${z.n} ${z.fee ? bs(z.fee) : 'gratis'}`).join(', ') + '. Si tu zona no está en la lista, la sucursal te confirma el costo antes de preparar el pedido.'; $('#faq-env').textContent = 'Sí. ' + t; $('#ter-env').textContent = t; };

/* ---------- search box: works from any page ---------- */
let typing = false, wait; const q = $('#q');
const run = () => { typing = true; $('#q-x').hidden = !q.value; if (route !== 'tienda') { if (!q.value.trim()) { typing = false; return; } const v = q.value; go('/tienda?q=' + encodeURIComponent(v)); } else { type(q.value); last = at(); scrollTo(0, 0); } typing = false; };
q.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(run, 90); }); $('#q-f').addEventListener('submit', e => { e.preventDefault(); clearTimeout(wait); run(); q.blur(); }); $('#q-x').onclick = () => { q.value = ''; run(); q.focus(); };
$('#back').onclick = () => history.state?.in ? history.back() : go('/');

/* ---------- clicks ---------- */
const lia = async t => { const m = await import('./lia.js'); m.openLia(t); };
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="/"]');
  if (a && !a.target && !a.hasAttribute('download') && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.button && !/^\/(admin|foto|img)/.test(a.pathname)) { e.preventDefault(); typing = false; const prod = a.pathname.startsWith('/producto/'); if (prod && $('#pv').classList.contains('on')) { history.replaceState(history.state, '', a.pathname); last = at(); view(parseInt(a.pathname.split('/')[2]), null); $('#pv-in').scrollTop = 0; document.title = `${P.get(parseInt(a.pathname.split('/')[2]))?.n} | De Licor Santa Cruz`; return; } if (!prod && $('#pv').classList.contains('on')) { history.replaceState(history.state, '', a.getAttribute('href')); $$('.layer.on').forEach(l => l.id !== 'age' && closeLayer(l)); last = at(); nav(); return; } $$('.layer.on').forEach(l => l.id !== 'age' && closeLayer(l)); go(a.getAttribute('href')); if (a.dataset.type) $(`#r-type input[value="${a.dataset.type}"]`)?.click(); return; }
  const ad = e.target.closest('[data-add]'); if (ad) { const c = ad.closest('.it,.ro,li,.cover'); add(+ad.dataset.add, 1, ad.dataset.from ? $(ad.dataset.from) : c?.querySelector('img')); return; }
  const m = e.target.closest('[data-adds]'); if (m) { m.dataset.adds.split(',').forEach(i => add(+i, 1)); m.textContent = 'Listo, están en tu pedido'; m.disabled = true; return; }
  if (e.target.closest('[data-lia]')) lia(); if (e.target.closest('[data-cart]')) openCart();
});
addEventListener('cart', () => { paint(); col(); });
$('.skip').onclick = e => { e.preventDefault(); $('#main').focus(); }; $('#cart-btn').onclick = $('#bar').onclick = openCart; $('#where').onclick = openPlace; $('#t-pas').onclick = () => openLayer($('#menu'));
new ResizeObserver(() => root.style.setProperty('--hh', $('#top').offsetHeight + 'px')).observe($('#top'));

(async () => {
  try { await loadCatalog(); } catch { $('#home').innerHTML = `<div class="legal"><h1>No pudimos cargar los precios</h1><p>Revisá tu conexión y probá de nuevo, o escribinos por WhatsApp.</p><p><button class="btn big" id="retry">Probar de nuevo</button> <a class="btn big wa" href="https://wa.me/59176688887">WhatsApp 766 88887</a></p></div>`; $('#retry').onclick = () => location.reload(); root.classList.add('ready'); return; }
  prune(P); const has = Object.entries(AISLES).filter(([k]) => k !== 'tabaco' && ALL.some(p => p.a === k)); $('#aisles').innerHTML = has.map(([k, n]) => `<a href="/tienda/${k}">${n}</a>`).join('');
  $('#menu-in').innerHTML = `<ul class="m-a"><li><a href="/tienda">Toda la tienda</a></li>${has.map(([k, n]) => `<li><a href="/tienda/${k}">${n}</a></li>`).join('')}</ul><ul class="m-b"><li><a href="/armar">Armá tu combo</a></li><li><a href="/eventos">Bebidas para eventos</a></li><li><a href="/sucursales">Sucursales y horarios</a></li><li><a href="/nosotros">Nuestra historia</a></li>${T.tobacco && SMOKE.length ? '<li><a href="/tienda/tabaco">Tabaco, solo adultos</a></li>' : ''}</ul>`;
  if (T.notice) { $('#notice').textContent = T.notice; $('#notice').hidden = false; } initStore(); badge(); where(); fees(); setInterval(where, 60000); await nav(true); root.classList.add('ready');
  if (!store.get('dl-18', false)) { openLayer($('#age')); $('#age-y').onclick = () => { store.set('dl-18', true); closeLayer($('#age')); }; $('#age-n').onclick = () => { $('#age-t').textContent = 'Te esperamos a los 18'; $('#age-m').textContent = 'Esta tienda es solo para mayores de edad.'; $('#age>div').remove(); }; }
  try { if (!sessionStorage.getItem('dl-v')) { sessionStorage.setItem('dl-v', '1'); count('visita'); } } catch { /* not counted */ }
})();
