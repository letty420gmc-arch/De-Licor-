import { ficha } from './fichas.js';
import { $, $$, ALL, SMOKE, T, P, bs, cost, esc, icon, norm, openLayer, search, slug, thumb } from './core.js';
import { AISLES, HIELO, TINT } from './data.js';
import { add } from './cart.js';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
gsap.registerPlugin(Flip);
const S = { a: '', q: '', sub: '', sort: '', max: 0, n: 24 }, grid = $('#grid'); let list = [];
const plus = p => p.x ? '<span class="soldout">Agotado</span>' : `<button class="add" data-add="${p.id}" aria-label="Agregar ${esc(p.n)}">${icon('plus')}</button>`;
export const card = p => `<article class="card${p.x ? ' xx' : ''}" style="--t:${TINT[p.a]}" data-id="${p.id}"><a class="card-im" href="${slug(p)}" aria-label="Ver ${esc(p.n)}">${thumb(p)}</a><h3>${esc(p.n)}</h3><p>${esc(p.v || AISLES[p.a])}</p><div><b>${cost(p)}</b>${plus(p)}</div></article>`;
const sheet = f => !f ? '' : `<section class="ficha" aria-label="Ficha del producto"><p>${esc(f.t)}</p><dl>${[['Origen', f.o], ['Alcohol', f.g], ['Cómo servirlo', f.how]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><small>Datos de referencia. El grado exacto de cada lote está en la etiqueta.</small></section>`;
export function initStore() {
  $('#aisles').innerHTML = [['', 'Todo'], ...Object.entries(AISLES).filter(([k]) => k !== 'tabaco' || T.tobacco && SMOKE.length)].map(([k, n]) => `<a href="/tienda${k ? '/' + k : ''}" data-a="${k}">${n}</a>`).join('');
  $('#store-q').addEventListener('input', e => { S.q = e.target.value; S.n = 24; draw(); });
  $('#store-f').addEventListener('submit', e => { e.preventDefault(); $('#store-q').blur(); });
  $('#sort').addEventListener('change', e => { S.sort = e.target.value; draw(); }); $('#max').addEventListener('change', e => { S.max = +e.target.value; S.n = 24; draw(); });
  $('#subs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.sub = S.sub === b.dataset.s ? '' : b.dataset.s; S.n = 24; draw(); });
  $('#more').addEventListener('click', () => { S.n += 24; draw(true); });
  grid.addEventListener('click', e => { if (e.target.closest('[data-reset]')) { Object.assign(S, { q: '', sub: '', max: 0, n: 24 }); $('#store-q').value = ''; $('#max').value = '0'; draw(); } });
}
export function show(a, q) { S.a = a in AISLES ? a : ''; S.sub = ''; S.n = 24; if (q != null) { S.q = q; $('#store-q').value = q; } draw(); const c = $('#aisles .on'); c && ($('#aisles').scrollLeft = c.offsetLeft - innerWidth / 2 + c.offsetWidth / 2); }
function draw(more) {
  let L = S.a === 'tabaco' ? SMOKE : S.a ? ALL.filter(p => p.a === S.a) : ALL; $('#warn').hidden = S.a !== 'tabaco'; const subs = S.a ? [...new Set(L.flatMap(p => p.s || []))] : [];
  if (S.sub) L = L.filter(p => p.s?.includes(S.sub)); if (S.max) L = L.filter(p => p.p <= S.max); if (norm(S.q).trim()) L = search(S.q, L);
  if (S.sort) L = [...L].sort((a, b) => S.sort === 'asc' ? a.p - b.p : b.p - a.p); L = [...L.filter(p => !p.x), ...L.filter(p => p.x)]; list = L;
  $('#store-title').textContent = S.a ? AISLES[S.a] : 'Toda la tienda'; $('#store').style.setProperty('--t', S.a ? TINT[S.a] : '#ffe92e');
  $$('#aisles a').forEach(x => { x.classList.toggle('on', x.dataset.a === S.a); x.dataset.a === S.a ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'); });
  $('#subs').innerHTML = subs.length > 1 ? subs.map(s => `<button data-s="${esc(s)}" aria-pressed="${s === S.sub}">${esc(s)}</button>`).join('') : '';
  $('#n').textContent = `${L.length} ${L.length === 1 ? 'producto' : 'productos'}`; const had = more ? grid.children.length : 0, html = L.slice(had, S.n).map(card).join('');
  if (more) grid.insertAdjacentHTML('beforeend', html); else grid.innerHTML = html || `<div class="empty"><h3>No encontramos “${esc(S.q || S.sub)}”</h3><p>Probá con otra marca, o quitá los filtros para ver todo el pasillo.</p><button class="btn" data-reset>Quitar filtros</button></div>`;
  $('#more').hidden = L.length <= S.n; $('#more').textContent = `Ver más (${Math.max(0, L.length - S.n)})`;
  gsap.fromTo([...grid.children].slice(had, had + 12), { y: 26, scale: .96 }, { y: 0, scale: 1, duration: .5, stagger: .025, ease: 'power3.out', clearProps: 'transform' });
}
const PAIR = { whisky: [HIELO, 58264], ron: [58253, HIELO], gin: [58247, HIELO, 67196], vodka: [58256, HIELO], singani: [58264, HIELO], tequila: [HIELO, 58256], espumantes: [59395, HIELO], licores: [HIELO, 58253], cervezas: [HIELO], cocteleria: [HIELO, 58256], vinos: [HIELO], combos: [HIELO], bebidas: [HIELO], otros: [HIELO], tabaco: [] };
export function view(id, src, onClose) {
  const p = P.get(+id); if (!p) return; const sib = ALL.filter(x => x.a === p.a && x.id !== p.id && !x.x).sort((a, b) => Math.abs(a.p - p.p) - Math.abs(b.p - p.p)).slice(0, 4), pair = PAIR[p.a].map(i => P.get(i)).filter(x => x && !x.x && x.id !== p.id); let q = 1; const el = $('#pv');
  $('#pv-in').innerHTML = `<div class="pv-im" style="--t:${TINT[p.a]}">${thumb(p)}</div><div class="pv-t"><a class="pv-a" href="/tienda/${p.a}">${AISLES[p.a]}</a><h2>${esc(p.n)}</h2><p>${esc([p.v, ...(p.s || [])].filter(Boolean).join(', '))}</p><p class="pv-p">${cost(p)}</p>${p.x ? '<p class="note">Agotado por ahora. Escribinos y te avisamos cuando vuelva.</p>' : ''}<div class="pv-b" ${p.x ? 'hidden' : ''}><div class="qty"><button data-d="-1" aria-label="Quitar uno">${icon('minus')}</button><output>1</output><button data-d="1" aria-label="Agregar uno">${icon('plus')}</button></div><button class="btn" data-pv data-focus>Agregar ${bs(p.p)}</button></div>
  ${sheet(ficha(p))}${pair.length ? '<h3>Va bien con</h3>' : ''}<ul class="pair">${pair.map(x => `<li><button data-add="${x.id}">${thumb(x)}<span>${esc(x.n)}<small>${bs(x.p)}</small></span>${icon('plus')}</button></li>`).join('')}</ul></div><div class="pv-s"><h3>Del mismo pasillo</h3><div class="mini">${sib.map(card).join('')}</div></div>`;
  $('#pv-in').onclick = e => { const d = e.target.closest('[data-d]'); if (d) { q = Math.max(1, Math.min(24, q + +d.dataset.d)); $('#pv-in output').textContent = q; $('[data-pv]').textContent = `Agregar ${bs(p.p * q)}`; } if (e.target.closest('[data-pv]')) add(p.id, q, $('.pv-im .sp,.pv-im .ph')); };
  const im = src?.querySelector?.('.sp'), st = im; openLayer(el, onClose); $('#pv-in').scrollTop = 0; if (st) { const t = $('.pv-im .sp'); Flip.fit(t, im, { scale: true }); gsap.to(t, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: .7, ease: 'expo.out', clearProps: 'transform' }); }
}
