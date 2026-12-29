// Search that forgives spelling ("paseña", "jhonny") and understands occasions, drinks and budgets.
import { norm } from './shared.js';
import { brand } from './grupos.js';
const HIELO = 58322;
const DROP = new Set('con de del la el los las un una unos unas y o en para por algo quiero busco tienen tenes hay precio precios cuanto cuesta frio fria frias frios helada heladas helado helados bien botella botellas me mi su bs bolivianos comprar delivery'.split(' '));
const ALIAS = { jw: 'johnnie walker', jd: 'jack daniels', guisqui: 'whisky', wiscky: 'whisky', scotch: 'whisky', birra: 'cerveza', birras: 'cerveza', chela: 'cerveza', chelas: 'cerveza', champan: 'espumante', champagne: 'champana', champaña: 'champana', cava: 'espumante', cola: 'coca', refresco: 'sodas', refrescos: 'sodas', soda: 'sodas', gaseosa: 'sodas', gaseosas: 'sodas', papas: 'pringles', cigarro: 'cigarrillos', cigarros: 'cigarrillos', cigarrillo: 'cigarrillos', vaper: 'vape', vapeador: 'vape' };
// Sounds the same, spells the same: ñ=n, c/s/z, qu/k, v/b, y/i, silent h, double letters.
export const sound = w => { w = norm(w).replace(/[^a-z0-9]/g, '').replace(/ch/g, '9').replace(/ph/g, 'f').replace(/h/g, '').replace(/qu/g, 'k').replace(/c(?=[ei])/g, 's').replace(/z/g, 's').replace(/[cq]/g, 'k').replace(/v/g, 'b').replace(/ll/g, 'i').replace(/y/g, 'i').replace(/([a-z])\1+/g, '$1'); return w.length > 3 ? w.replace(/(?<=[^aeiou])es$|s$/, '') : w; };
// Edit distance that counts swapped neighbours as one mistake; stops early past `max`.
export function dist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1; let p2 = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; let low = i; for (let j = 1; j <= b.length; j++) { let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1); c[j] = v; if (v < low) low = v; } if (low > max) return max + 1; p2 = p; p = c; }
  return p[b.length];
}
const index = p => p._t || (p._t = (() => { const main = norm(p.n + ' ' + (p.v || '')).split(/[^a-z0-9]+/).filter(Boolean), more = norm([p.a, brand(p), ...(p.s || [])].join(' ')).split(/[^a-z0-9]+/).filter(Boolean); return { main: main.map(sound), more: more.map(sound), first: sound(main[0] || '') }; })());
const vocab = new WeakMap();
function words(pool) { let v = vocab.get(pool); if (!v) { v = new Map(); for (const p of pool) { const t = index(p); for (const w of new Set([...t.main, ...t.more])) if (w.length > 2) v.set(w, (v.get(w) || 0) + 1); } vocab.set(pool, v); } return v; }
function near(t, pool) {
  const max = t.length < 4 ? 0 : t.length < 6 ? 1 : 2; if (!max) return []; let best = max + 1, L = [];
  for (const [w, n] of words(pool)) { if (/^\d/.test(w)) continue; const d = Math.min(dist(t, w, max), t.length > 4 && w.length > t.length ? dist(t, w.slice(0, t.length), 1) + .5 : 9) + (w[0] === t[0] ? 0 : .6); if (d < best) { best = d; L = [[w, n]]; } else if (d === best) L.push([w, n]); }
  return best <= max + .5 ? L.sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]) : [];
}
const score = (p, t) => { const x = index(p); if (x.first === t) return 5; if (x.main.includes(t)) return 4; if (x.first.startsWith(t)) return 3.5; if (x.main.some(w => w.startsWith(t))) return 3; if (x.more.some(w => w.startsWith(t))) return 2; return t.length > 3 && x.main.some(w => w.includes(t)) ? 1 : 0; };
function tokens(q) { return norm(q).replace(/(\d)\s*(l|lt|lts|litros?|ml|cc)\b/g, (_, n, u) => n + (/^m|^c/.test(u) ? ' ml' : ' l')).split(/[^a-z0-9ñ]+/).filter(w => w && !DROP.has(w)).flatMap(w => (ALIAS[w] || w).split(' ')).map(w => { const s = sound(w); return s.length < 2 && w.length > 2 ? w : s; }).filter(Boolean); }
function run(T, pool, fuzzy) {
  let fixed = false; const ways = T.map(t => { if (pool.some(p => score(p, t))) return [t]; if (!fuzzy) return []; const n = near(t, pool); if (n.length) fixed = true; return n; });
  if (ways.some(w => !w.length)) return { L: [], ways, fixed };
  const L = pool.map((p, i) => { let s = 0; for (const w of ways) { const m = Math.max(...w.map(t => score(p, t))); if (!m) return null; s += m; } return [s, i, p]; }).filter(Boolean).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[2]);
  return { L, ways, fixed };
}
export function search(q, pool, fuzzy = true) { const T = tokens(q); return T.length ? run(T, pool, fuzzy).L : [...pool]; }

const ids = (P, L) => L.map(i => P.find(p => p.id === i)).filter(p => p && !p.x), some = (pool, qs, n) => qs.flatMap(q => search(q, pool, false).filter(p => !p.x && p.a !== 'bebidas').slice(0, n));
const low = L => [...L].sort((a, b) => a.p - b.p);
export const DRINKS = [
  [/chufla[iy]/, 'Para el chuflay: singani, ginger ale, hielo y una rodaja de lima.', [57653, 57655, 58264, 72548, HIELO, 63308]],
  [/spritz|esprit/, 'Para el spritz: Aperol, espumante, hielo y naranja.', [75392, 59395, 61710, 58999, HIELO, 71066]],
  [/cuba libre|cubata/, 'Para la cuba libre: ron, Coca Cola, hielo y lima.', [75385, 57614, 57594, 58253, HIELO]],
  [/gin.?tonic/, 'Para el gin tonic: gin, tónica bien fría, hielo y limón.', [75399, 73222, 59349, 72919, 58247, 67196, HIELO]],
  [/negroni/, 'Para el negroni: gin, Campari y vermouth rosso en partes iguales.', [57649, 57704, 57666, HIELO]],
  [/margarita(?!.*copa)/, 'Para la margarita: tequila, triple sec, limón y sal.', [61705, 57760, 57739, HIELO]],
];
export const OCCASIONS = {
  previa: ['Previa', /previa|fiesta|farra|joda/, 'Para la previa: combos con mezclador y hielo.', p => p.filter(x => x.a === 'combos')],
  asado: ['Asado', /asado|parrill|churrasc/, 'Para el asado: cerveza, un tinto con cuerpo y fernet.', p => [...some(p, ['pacena', 'huari'], 3), ...some(p, ['malbec', 'tannat'], 5), ...some(p, ['branca'], 3), ...ids(p, [HIELO])]],
  cumple: ['Cumple', /cumple/, 'Para el cumple: combos, espumante y algo para regalar.', p => [...p.filter(x => x.a === 'combos').slice(0, 8), ...some(p, ['chandon', 'altosama'], 4), ...some(p, ['gentleman', 'old parr'], 2)]],
  regalo: ['Regalo', /regal|obsequi|aguinaldo/, 'Para regalar: botellas que se ven y se recuerdan.', p => p.filter(x => ['whisky', 'ron', 'gin', 'tequila', 'singani', 'espumantes'].includes(x.a) && x.p >= 180 && x.p <= 1500 && !x.x && !/lata|sin caja/i.test(x.n)).sort((a, b) => (b.pr || 0) - (a.pr || 0) || a.p - b.p)],
  boda: ['Boda', /boda|matrimonio|brind|ano nuevo|navidad|fin de ano/, 'Para brindar: espumantes, del más accesible al más especial.', p => low(p.filter(x => x.a === 'espumantes' && !x.x))],
  cena: ['Cena', /cena|romantic|pareja|aniversario/, 'Para una cena: vinos y espumantes que no fallan.', p => [...some(p, ['pinot noir', 'cabernet franc', 'chandon'], 5), ...some(p, ['rose'], 5)]],
};
const LABEL = L => { const W = L.map(p => p.n.split(/\s+/)); let i = 0; while (W[0]?.[i] && W.every(w => w[i] && norm(w[i]) === norm(W[0][i]))) i++; return W.length > 1 && i ? W[0].slice(0, i).join(' ') : ''; };
// What the shop page shows for a query: the list, a line that says how it was understood, and whether it was corrected.
export function find(q, pool, drinks = true) {
  const t = norm(q).trim(), max = +(/(?:hasta|menos de|max\w*|bs\.?|presupuesto(?: de)?)\s*(?:bs\.?\s*)?(\d{2,5})/.exec(t) || /(\d{2,5})\s*(?:bs|bolivianos|pesos)/.exec(t) || [])[1] || 0;
  const cheap = /\b(barat\w*|econom\w*)\b/.test(t), sale = /\b(oferta\w*|promo\w*|descuento\w*|rebaja\w*)\b/.test(t), cap = L => max ? L.filter(p => p.p <= max) : L;
  const rest = t.replace(/(?:hasta|menos de|max\w*|presupuesto(?: de)?)\s*(?:bs\.?\s*)?\d{2,5}|\d{2,5}\s*(?:bs|bolivianos|pesos)|bs\.?\s*\d{2,5}|\b(barat\w*|econom\w*|oferta\w*|promo\w*|descuento\w*|rebaja\w*|mas|muy)\b/g, ' ').trim(), T = tokens(rest), uniq = L => [...new Set(L)];
  if (drinks) for (const [re, txt, L] of DRINKS) if (re.test(rest)) return { L: uniq([...ids(pool, L), ...(T.length < 3 ? run(T, pool, false).L : [])]), note: txt };
  const exact = T.length ? run(T, pool, false).L : [];
  if (!exact.length) for (const [, re, txt, f] of Object.values(OCCASIONS)) if (re.test(rest)) { const L = uniq(cap(f(pool))); return { L: cheap ? low(L) : L, note: txt + (max ? ` Hasta ${max} Bs.` : '') }; }
  if (!T.length) { const drink = pool.filter(p => !p.x && !['bebidas', 'otros'].includes(p.a)); if (sale) { const L = pool.filter(p => p.w && !p.x); return L.length ? { L, note: 'Con descuento hoy.' } : { L: pool.filter(p => p.a === 'combos'), note: 'Hoy no hay rebajas. Los combos ya vienen con mezclador y hielo.' }; } if (cheap || max) return { L: max ? cap(drink).sort((a, b) => b.p - a.p) : low(drink), note: max ? `Todo esto entra en Bs ${max}.` : 'De menor a mayor precio.' }; return { L: [...pool], note: '' }; }
  let { L, ways, fixed } = exact.length ? { L: exact, fixed: false } : run(T, pool, true), note = '';
  if (L.length && fixed) { const s = LABEL(L); note = s ? `Entendimos ${s}.` : 'No está escrito igual, pero encontramos esto.'; }
  if (!L.length && ways) { const k = ways.flatMap(w => w); if (k.length && T.length > 1) { L = pool.map((p, i) => [k.filter(t => score(p, t) > 1).length, i, p]).filter(x => x[0]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 24).map(x => x[2]); if (L.length) note = 'No hay algo exacto. Esto se parece.'; } }
  L = cap(L); if (cheap) L = low(L); if (sale && L.some(p => p.w)) L = L.filter(p => p.w); if (max && L.length) note = `${note} Hasta Bs ${max}.`.trim(); return { L, note, fixed };
}
