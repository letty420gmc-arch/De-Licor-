import { ficha } from './fichas.js';
import { $, $$, ALL, P, SMOKE, T, bs, closeLayer, cost, count, esc, icon, openLayer, slug, thumb } from './core.js';
import { AISLES, ESTANTES, PARTS, RECETA, WORLDS } from './data.js';
import { SIZES, brand, group, label, ml, title } from './grupos.js';
import { find } from './buscar.js';
import { add, inCart, placeText } from './pedido.js';
const CUT = new Set([57603,57614,57653,57655,57711,57774,57777,57785,58137,59211,59395,59467,61598,61861,62444,62483,62591,62828,63216,66325,66326,69992,70397,70720,72919,73179,73221,73222,73227,75374,75377,75392,77449]); // sharper pictures for the product page
const S = { a: '', q: '', sub: '', marca: '', max: 0, tam: '', orig: '', orden: '', n: 24 }, KEYS = { q: 'q', sub: 'tipo', marca: 'marca', max: 'hasta', tam: 'tam', orig: 'origen', orden: 'orden' }; let grid, seen = '', late;

/* ---------- price tags, shelves and rows ---------- */
export const tag = (p, pre = '') => p.x ? `<span class="tag out">${pre}Agotado</span>` : `<button class="tag${inCart(p.id) ? ' on' : ''}" data-add="${p.id}" aria-label="Agregar ${esc(p.n)}${p.v ? ' ' + esc(p.v) : ''}, ${bs(p.p)}">${pre}<b>${bs(p.p)}</b><i>${inCart(p.id) || icon('plus')}</i></button>`;
export const paint = () => $$('button.tag').forEach(t => { const n = inCart(+t.dataset.add); t.classList.toggle('on', !!n); t.lastElementChild.innerHTML = n || icon('plus'); });
const Z = p => { const m = ml(p); return !m || ['bebidas', 'cervezas', 'cocteleria', 'combos', 'otros'].includes(p.a) ? 1 : m <= 100 ? .56 : m <= 375 ? .76 : 1; };
export const off = p => p.w ? Math.round((1 - p.p / p.w) * 100) : 0;
export const saving = p => { const L = (PARTS[p.id] || []).map(i => P.get(i)); if (!L.length || L.some(x => !x || x.x)) return null; const apart = L.reduce((s, x) => s + x.p, 0); return apart > p.p ? { apart, save: Math.round((apart - p.p) * 100) / 100 } : null; };
export const card = g => { const p = g.p, s = p.a === 'combos' && saving(p), d = off(p); return `<article class="it${p.x ? ' xx' : ''}" data-id="${p.id}"><a class="im" href="${slug(p)}" tabindex="-1" aria-hidden="true" style="--z:${Z(p)}">${thumb(p)}${d ? `<em>-${d} %</em>` : ''}</a><div class="ra">${tag(p)}</div><a class="tx" href="${slug(p)}"><b>${esc(title(g))}</b><span>${esc([p.v, g.L.length > 1 ? g.L.length + ' tamaños' : ''].filter(Boolean).join(', '))}${p.w ? ` <s>${bs(p.w)}</s>` : ''}${s ? `Por separado ${bs(s.apart)}` : ''}</span></a></article>`; };
const rowOf = g => `<li class="ro"><a class="im" href="${slug(g.p)}" tabindex="-1" aria-hidden="true" style="--z:${Z(g.p)}">${thumb(g.p)}</a><div><a href="${slug(g.p)}">${esc(title(g))}</a><div>${g.L.map(p => tag(p, g.L.length > 1 || p.v ? `<span>${esc(label(p))}</span>` : '')).join('')}</div></div></li>`;
export const shelf = L => `<div class="shelf line" tabindex="0" role="group">${L.map(card).join('')}</div>`;
// The rail runs to the edge even when the last row is short.
function fill() { if (!grid) return; $$('.fi', grid).forEach(x => x.remove()); if (!grid.classList.contains('shelf')) return; const c = getComputedStyle(grid).gridTemplateColumns.split(' ').length, k = grid.children.length % c; if (k && !grid.querySelector('.empty')) grid.insertAdjacentHTML('beforeend', '<article class="it fi" aria-hidden="true"><div class="im"></div><div class="ra"></div></article>'.repeat(c - k)); }
let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; fill(); } });

/* ---------- filters ---------- */
const LANDS = 'Bolivia Argentina Chile Brasil Perú México Escocia Irlanda Italia Francia España Portugal Alemania Inglaterra Japón Guatemala Nicaragua Panamá Cuba Venezuela Suecia Rusia Polonia Colombia'.split(' ').concat(['Puerto Rico', 'Estados Unidos', 'República Dominicana', 'Países Bajos']), lands = new Map();
const land = p => { if (!lands.has(p.id)) { const o = ficha(p)?.o || ''; lands.set(p.id, LANDS.find(l => o.includes(l)) || ''); } return lands.get(p.id); };
const size = (p, k) => { const s = SIZES.find(x => x[0] === k), m = ml(p); return !!(s && m && s[2](m)); }, CAPS = [30, 50, 100, 200, 500, 1000];
const TESTS = { sub: (p, v) => p.s?.includes(v), marca: (p, v) => brand(p) === v, max: (p, v) => p.p <= v, tam: size, orig: (p, v) => land(p) === v };
const pass = (L, skip) => Object.entries(TESTS).reduce((r, [k, f]) => S[k] && k !== skip ? r.filter(p => f(p, S[k])) : r, L);
// The bottles people ask for most open each aisle.
const TOP = new Map(ESTANTES.flatMap(e => e[3]).map((id, i) => [id, i])), first = (a, b) => (TOP.get(a.id) ?? 999) - (TOP.get(b.id) ?? 999);
const pool = () => S.a ? ALL.filter(p => p.a === S.a) : ALL;
let result = { L: [], note: '' };
function facets() {
  const tally = (k, f) => { const M = new Map(); for (const p of pass(result.L, k)) for (const v of [f(p)].flat()) if (v) M.set(v, (M.get(v) || 0) + 1); return [...M].sort((a, b) => b[1] - a[1]); };
  const base = pass(result.L, 'max');
  return [['sub', 'Tipo', S.a ? tally('sub', p => p.s || []).map(([v, n]) => [v, v, n]) : []], ['marca', 'Marca', tally('marca', brand).map(([v, n]) => [v, v, n])], ['max', 'Precio', CAPS.map(c => [c, 'Hasta ' + bs(c), base.filter(p => p.p <= c).length]).filter((x, i, a) => x[2] && x[2] < base.length && x[2] !== a[i - 1]?.[2])], ['tam', 'Tamaño', SIZES.map(([k, t]) => [k, t, pass(result.L, 'tam').filter(p => size(p, k)).length]).filter(x => x[2])], ['orig', 'Origen', tally('orig', land).map(([v, n]) => [v, v, n])]].filter(f => f[2].length > 1 || S[f[0]]);
}
const nameOf = (k, v) => k === 'max' ? 'Hasta ' + bs(v) : k === 'tam' ? SIZES.find(s => s[0] === v)?.[1] : v;
function filters(only) {
  const F = facets().filter(f => !only || f[0] === only); $('#filt h2').textContent = only ? F[0]?.[1] || 'Filtros' : 'Filtros'; $('#filt').dataset.only = only || '';
  $('#filt-in').innerHTML = (only ? '' : `<section><h3>Orden</h3><div class="chips">${[['', 'Recomendado'], ['asc', 'Menor precio'], ['desc', 'Mayor precio']].map(([v, t]) => `<button class="chip" data-k="orden" data-v="${v}" aria-pressed="${S.orden === v}">${t}</button>`).join('')}</div></section>`) + F.map(([k, t, L]) => `<section>${only ? '' : `<h3>${t}</h3>`}<div class="chips">${L.map(([v, n, c]) => `<button class="chip" data-k="${k}" data-v="${esc(v)}" aria-pressed="${String(S[k]) === String(v)}">${esc(n)} <small>${c}</small></button>`).join('')}</div></section>`).join(''); $('#f-ok').textContent = `Ver ${shown} ${shown === 1 ? 'producto' : 'productos'}`;
}
const clear = () => Object.assign(S, { sub: '', marca: '', max: 0, tam: '', orig: '', orden: '', n: 24 });
function keep() { const q = new URLSearchParams(); for (const [k, n] of Object.entries(KEYS)) if (S[k]) q.set(n, S[k]); const t = q.toString(); history.replaceState(history.state, '', '/tienda' + (S.a ? '/' + S.a : '') + (t ? '?' + t : '')); }

/* ---------- the page ---------- */
let shown = 0;
export function initStore() {
  $('#store').innerHTML = `<div class="st-h"><h1 id="store-title"></h1><span id="n" role="status"></span></div><p id="hint" hidden></p><div class="chips bar" id="chips"></div><div id="grid"></div><button class="btn alt big" id="more" hidden></button><div class="help"><p><b>¿No sabés cuál elegir?</b> LÍA te recomienda según tu presupuesto.</p><button class="btn navy" data-lia>Preguntale a LÍA</button></div>`; grid = $('#grid');
  $('#chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('open' in b.dataset) { filters(b.dataset.open); openLayer($('#filt')); } else { S[b.dataset.k] = S[b.dataset.k] === b.dataset.v ? '' : b.dataset.v; S.n = 24; keep(); draw(); } };
  $('#filt-in').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const { k, v } = b.dataset, x = k === 'max' ? +v : v; S[k] = S[k] === x ? (k === 'max' ? 0 : '') : x; S.n = 24; keep(); draw(); filters($('#filt').dataset.only); $(`#filt-in [data-k="${k}"][data-v="${CSS.escape(v)}"]`)?.focus(); };
  $('#f-clear').onclick = () => { clear(); keep(); draw(); filters($('#filt').dataset.only); };
  $('#more').onclick = () => { const k = grid.children.length; S.n += 24; draw(); grid.children[k]?.querySelector('.tx,div>a')?.focus({ preventScroll: true }); };
  grid.addEventListener('click', e => { if (e.target.closest('[data-reset]')) { clear(); keep(); draw(); } });
}
// Reads the address, so every search and filter can be shared, reloaded and reached with Back.
export function show(a) { const u = new URLSearchParams(location.search), next = a in AISLES && a !== 'tabaco' ? a : ''; const same = seen === location.pathname + location.search; S.a = next; for (const [k, n] of Object.entries(KEYS)) S[k] = k === 'max' ? +u.get(n) || 0 : u.get(n) || ''; if (!same) S.n = 24; $('#q').value = S.q; draw(); }
export function type(q) { S.q = q; S.n = 24; keep(); draw(); }
export const aisle = () => S.a;
function draw() {
  seen = location.pathname + location.search; const q = S.q.trim(); let r = q ? find(q, pool()) : { L: pool(), note: '' };
  if (q && !r.L.length && S.a) { r = find(q, ALL); if (r.L.length) r.note = `No hay en ${AISLES[S.a]}. ${r.note || 'Encontramos esto en otros pasillos.'}`; } result = r;
  let L = pass(r.L); if (S.orden) L = [...L].sort((x, y) => S.orden === 'asc' ? x.p - y.p : y.p - x.p); else if (!q) L = [...L].sort(first); L = [...L.filter(p => !p.x), ...L.filter(p => p.x)];
  const G = group(L, S.orden || /barat|econom/i.test(q)); shown = G.length; $('#store-title').textContent = q ? `“${q}”` : S.a ? AISLES[S.a] : 'Toda la tienda'; $('#n').textContent = `${shown} ${shown === 1 ? 'producto' : 'productos'}`; $('#hint').hidden = !r.note || !shown; $('#hint').textContent = r.note;
  const used = Object.keys(TESTS).filter(k => S[k]).length + (S.orden ? 1 : 0), F = facets(), subs = F.find(f => f[0] === 'sub');
  $('#chips').innerHTML = `<button class="chip" data-open="">${icon('sliders')}Filtros${used ? ` <b>${used}</b>` : ''}</button>` + F.filter(f => f[0] !== 'sub').map(([k, t]) => `<button class="chip" data-open="${k}" aria-pressed="${!!S[k]}">${esc(S[k] ? nameOf(k, S[k]) : t)}</button>`).join('') + (subs ? subs[2].map(([v]) => `<button class="chip" data-k="sub" data-v="${esc(v)}" aria-pressed="${S.sub === v}">${esc(v)}</button>`).join('') : '');
  grid.className = q ? 'rows' : 'shelf'; grid.innerHTML = G.slice(0, S.n).map(q ? rowOf : card).join('') || `<div class="empty"><h2>${q ? `No encontramos “${esc(q)}”` : 'Nada con esos filtros'}</h2><p>${used ? 'Probá quitando los filtros.' : 'Probá con la marca o el tipo de bebida, o preguntale a LÍA.'}</p>${used ? '<button class="btn" data-reset>Quitar filtros</button>' : '<button class="btn" data-lia>Preguntale a LÍA</button>'}</div>`; fill();
  $('#more').hidden = G.length <= S.n; $('#more').textContent = `Ver más (${Math.max(0, G.length - S.n)})`; clearTimeout(late); if (q && !r.L.length) late = setTimeout(() => count('sin', q), 1500);
}

/* ---------- tobacco: its own page, adults only, a plain list without pictures ---------- */
const TOB = 'dl-tab'; const adult = () => { try { return sessionStorage.getItem(TOB) === '1'; } catch { return false; } };
export function smoke(open) {
  const el = $('#tabaco'); if (!T.tobacco || !SMOKE.length) return false; if (open) try { sessionStorage.setItem(TOB, '1'); } catch { /* asks again next time */ }
  const W = '<p class="law">VENTA PROHIBIDA A MENORES DE 18 AÑOS DE EDAD. FUMAR Y VAPEAR DAÑA TU SALUD. LA NICOTINA ES ADICTIVA.</p>';
  el.innerHTML = adult() || open ? `${W}<div class="legal"><h1>Tabaco</h1>${[...new Set(SMOKE.flatMap(p => p.s?.[0] || 'Otros'))].map(s => `<h2>${esc(s)}</h2><ul class="plain">${SMOKE.filter(p => (p.s?.[0] || 'Otros') === s).map(p => `<li><span>${esc(p.n)}${p.v ? `<small>${esc(p.v)}</small>` : ''}</span>${tag(p)}</li>`).join('')}</ul>`).join('')}</div>` : `${W}<div class="legal"><h1>Solo para adultos</h1><p>Esta sección muestra productos de tabaco. Entrá solo si tenés 18 años o más. Pedimos el carnet al entregar.</p><p><button class="btn big" id="tab-y">Tengo 18 años o más</button> <a class="btn alt big" href="/">Volver al inicio</a></p></div>`;
  $('#tab-y')?.addEventListener('click', () => { smoke(true); $('#tabaco h1').tabIndex = -1; $('#tabaco h1').focus(); }); return true;
}

/* ---------- product ---------- */
const sheet = f => !f ? '' : `<section class="ficha"><h3>Sobre esta bebida</h3><p>${esc(f.t)}</p><dl>${[['Origen', f.o], ['Alcohol', f.g], ['Cómo servirlo', f.how]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><small>Datos de referencia. El grado exacto de cada lote está en la etiqueta.</small></section>`;
const get = L => L.map(i => P.get(i)).filter(p => p && !p.x);
export function view(id, onClose) {
  const p0 = P.get(+id); if (!p0) return; const all = group(ALL.filter(x => x.a === p0.a)), g = all.find(x => x.L.includes(p0)) || { p: p0, L: [p0] }; let p = p0, q = 1; const el = $('#pv'), box = $('#pv-in');
  const sib = all.filter(x => x !== g && !x.p.x).sort((a, b) => Math.abs(a.p.p - p0.p) - Math.abs(b.p.p - p0.p)).slice(0, 8), r = RECETA[p0.a], mix = r && !['Sin alcohol'].includes(p0.s?.[0]) ? get(r[1]) : [], parts = get([...new Set(PARTS[p0.id] || [])]), world = p0.a === 'combos' && WORLDS.find(w => PARTS[p0.id]?.includes(w.id));
  const draw = () => {
    const s = saving(p), perL = x => ml(x) && x.a !== 'otros' ? `${bs(Math.round(x.p / ml(x) * 1000))} por litro` : '', im = CUT.has(p.id) && !p.im ? `<img class="bt" src="/img/cut/${p.id}.webp" alt="${esc(p.n)}">` : thumb(p, '', 1);
    box.innerHTML = `<div class="pv-im">${im}${off(p) ? `<em>-${off(p)} %</em>` : ''}</div><div class="pv-t"><a class="pv-a" href="/tienda/${p.a}">${AISLES[p.a]}</a><h2>${esc(title({ ...g, p }))}</h2><p class="pv-v">${esc([p.v, ...(p.s || [])].filter(Boolean).join(', '))}</p><p class="pv-p">${cost(p)}</p>
    ${g.L.length > 1 ? `<div class="sizes" role="group" aria-label="Tamaño">${g.L.map(x => `<button data-size="${x.id}" aria-pressed="${x === p}" ${x.x ? 'class="out"' : ''}><b>${esc(label(x))}, ${bs(x.p)}</b><small>${x.x ? 'Agotado' : perL(x)}</small></button>`).join('')}</div>` : perL(p) ? `<p class="note">${perL(p)}</p>` : ''}
    ${s ? `<p class="save">Por separado ${bs(s.apart)}. Ahorrás ${bs(s.save)}.</p>` : ''}${p.x ? '<p class="note">Agotado por ahora. Escribinos por WhatsApp y te avisamos cuando vuelva.</p>' : ''}
    ${parts.length ? `<section class="mix"><h3>Qué trae</h3><div>${parts.map(x => { const k = PARTS[p0.id].filter(i => i === x.id).length; return `<span>${thumb(x)}<small>${k > 1 ? k + ' x ' : ''}${esc(x.n)} ${esc(x.v || '')}</small></span>`; }).join('')}</div>${world ? '<a class="btn alt" href="/armar">Cambiar ingredientes</a>' : ''}</section>` : ''}
    ${mix.length ? `<section class="mix"><h3>${r[0]}</h3><div>${mix.map(x => `<span>${thumb(x)}<small>${esc(x.n)} ${esc(x.v || '')}<br><b>${bs(x.p)}</b></small></span>`).join('')}</div><button class="btn alt" data-adds="${mix.map(x => x.id).join()}">${mix.length > 1 ? 'Sumar los dos' : 'Sumar'}, ${bs(mix.reduce((a, x) => a + x.p, 0))}</button></section>` : ''}
    <p class="ship">${icon('moto')}${esc(placeText())}</p>${sheet(ficha(p))}</div>${sib.length ? `<div class="pv-s"><h3>Del mismo pasillo</h3>${shelf(sib)}</div>` : ''}
    <div class="buy" ${p.x ? 'hidden' : ''}><div class="qty"><button data-d="-1" aria-label="Quitar uno">${icon('minus')}</button><output>${q}</output><button data-d="1" aria-label="Agregar uno">${icon('plus')}</button></div><button class="btn big" data-pv data-focus>Agregar, ${bs(p.p * q)}</button></div>`;
  };
  draw(); box.onclick = e => { const d = e.target.closest('[data-d]'), z = e.target.closest('[data-size]'); if (d) { q = Math.max(1, Math.min(24, q + +d.dataset.d)); $('output', box).textContent = q; $('[data-pv]', box).textContent = `Agregar, ${bs(p.p * q)}`; } if (z) { p = P.get(+z.dataset.size); const y = box.scrollTop; draw(); box.scrollTop = y; $(`[data-size="${p.id}"]`, box).focus({ preventScroll: true }); if (location.pathname.startsWith('/producto/')) history.replaceState(history.state, '', slug(p)); document.title = `${p.n} | De Licor Santa Cruz`; } if (e.target.closest('[data-pv]')) { add(p.id, q); closeLayer(el); } };
  openLayer(el, onClose); box.scrollTop = 0;
}
