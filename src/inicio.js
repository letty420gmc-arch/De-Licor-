import { $, ALL, P, T, branch, bs, esc, icon, reduced, thumb } from './core.js';
import { AISLES, ESTANTES, PORTADA } from './data.js';
import { group } from './grupos.js';
import { OCCASIONS } from './buscar.js';
import { column, again } from './pedido.js';
import { mine } from './pedidos.js';
import { saving, shelf } from './tienda.js';
const COVER = new Set([75374, 75377, 75385, 75386, 75392, 75397, 75399, 75408]);
const rates = () => T.ratings.length ? `<h2>Lo que dicen en Google</h2><ul class="rates">${T.ratings.map(r => `<li><a href="https://www.google.com/maps/search/?api=1&query=${branch(r.b).map}" target="_blank" rel="noopener">${branch(r.b).name}</a><span><b>${String(r.r).replace('.', ',')}</b> de 5, ${r.c.toLocaleString('es-BO')} opiniones</span></li>`).join('')}</ul><p class="note">Leído en Google Maps el ${T.ratingsAt.split('-').reverse().join('/')}.</p>` : '';
const last = () => mine().find(o => o.items.some(i => P.has(i.id) && !P.get(i.id).x));
const price = o => o.items.reduce((s, i) => s + (P.get(i.id) && !P.get(i.id).x ? P.get(i.id).p * i.q : 0), 0);
const head = (t, m, u) => `<div class="sh-h"><h2>${t}</h2><span><a href="${u}">${m}</a><button class="arr" data-go="-1" aria-label="${t}, ver anteriores">${icon('left')}</button><button class="arr" data-go="1" aria-label="${t}, ver más">${icon('right')}</button></span></div>`;
export function home() {
  const all = group(ALL), g = id => all.find(x => x.L.some(p => p.id === id)), h = PORTADA.map(x => [P.get(x[0]), ...x.slice(1)]).find(x => x[0] && !x[0].x), s = h && saving(h[0]), o = last(), combos = ALL.filter(p => p.a === 'combos' && !p.x && (!h || p.id !== h[0].id)).sort((a, b) => (saving(b)?.save || 0) - (saving(a)?.save || 0)).slice(0, 8).map(p => ({ p, L: [p] }));
  const line = ([t, m, u, ids]) => { const L = [...new Set(ids.map(g).filter(x => x && !x.p.x))]; return L.length < 3 ? '' : `${head(t, m, u)}${shelf(L)}`; };
  $('#home').innerHTML = `<div class="h-main">${o ? `<section class="again">${thumb(P.get(o.items.find(i => P.has(i.id)).id))}<p><b>Tu último pedido</b>${esc(o.items.map(i => i.n).join(', '))}</p><button class="btn alt" data-again>${icon('again')}${bs(price(o))}</button></section>` : ''}
  ${h ? `<section class="cover"><div><h1>${h[1]}</h1><p>${h[2]}${s ? `<br>Por separado ${bs(s.apart)}.` : ''}</p><p class="acts"><button class="btn big" data-add="${h[0].id}">Agregar, ${bs(h[0].p)}</button><a class="btn big ghost" href="/armar">Cambiar ingredientes</a></p></div>${COVER.has(h[0].id) ? `<img src="/img/combos/${h[0].id}.webp" alt="${esc(h[0].n)}" fetchpriority="high">` : thumb(h[0], '', 1)}</section>` : '<h1 class="sr">De Licor Santa Cruz</h1>'}
  <div class="sh-h"><h2>¿Qué toca hoy?</h2></div><div class="chips bar">${Object.values(OCCASIONS).map(([n]) => `<a class="chip" href="/tienda?q=${n.toLowerCase()}">${n}</a>`).join('')}<a class="chip" href="/tienda?q=regalo+hasta+300">Regalo hasta Bs 300</a></div>
  ${line(ESTANTES[0])}${combos.length ? `${head('Combos con hielo', 'Ver combos', '/tienda/combos')}${shelf(combos)}` : ''}${ESTANTES.slice(1).map(line).join('')}
  <section class="h-ais"><h2>Todos los pasillos</h2><ul>${Object.entries(AISLES).filter(([k]) => k !== 'tabaco' && all.some(x => x.p.a === k)).map(([k, n]) => `<li><a href="/tienda/${k}"><b>${n}</b><span>${all.filter(x => x.p.a === k).length}</span></a></li>`).join('')}</ul></section>
  <section class="h-two"><a href="/eventos"><h2>¿Cuánto llevo para 80 personas?</h2><p>Contanos el evento y te sale la cantidad estimada.</p><span class="btn">Calcular mi evento</span></a><a href="/armar"><h2>Armá tu propio combo</h2><p>Elegís botella, mezclador y hielo. El precio se suma solo.</p><span class="btn">Armar combo</span></a></section>
  <section class="h-rate">${rates()}</section></div><aside id="col" aria-label="Resumen"><div id="col-c"></div><div class="col-r">${rates()}</div></aside>`;
  $('#home').onclick = e => { const g = e.target.closest('[data-go]'); if (g) { const s = g.closest('.sh-h').nextElementSibling; s.scrollBy({ left: g.dataset.go * s.clientWidth * .8, behavior: reduced ? 'auto' : 'smooth' }); } if (e.target.closest('[data-again]')) again(last().items); }; col();
}
export const col = () => { const c = $('#col-c'); if (c) c.innerHTML = column(); };
