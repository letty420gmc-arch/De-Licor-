// LÍA, the virtual receptionist. Fixed rules for age and hours, then the AI at /api/lia, then the built-in catalogue engine.
import { $, ALL, P, T, bs, closeLayer, esc, icon, norm, openLayer, search, status, thumb, wa } from './core.js';
import { AISLES, BRANCHES, HIELO, WORLDS } from './data.js';
import { gsap } from 'gsap';
const el = $('#lia'), log = $('#lia-log'), hist = []; let busy = false, started = false;
const get = ids => ids.map(i => P.get(i)).filter(p => p && !p.x);
const RECIPES = { chuflay: ['50 ml de singani, mucho hielo, ginger ale hasta arriba y una rodaja de lima. Se arma directo en vaso largo.', [57653, 58264, HIELO]], spritz: ['3 partes de espumante, 2 de Aperol y un toque de soda, con hielo y naranja.', [59395, 61710, HIELO]], cuba: ['50 ml de ron, 120 ml de Coca Cola, medio limón exprimido y hielo.', [57614, 58253, HIELO]], tonic: ['50 ml de gin, 150 ml de tónica bien fría, hielo hasta el borde y limón.', [73222, 58247, HIELO]], negroni: ['Partes iguales de gin, Campari y vermouth rosso, con hielo y naranja.', [57649, 57704, 57666]], fernet: ['70 % Coca Cola, 30 % Fernet Branca y mucho hielo.', [75374]] };
const OCC = [[/asado|parrill|churras/, 'Para un asado armaría tinto con cuerpo y algo frío para la espera.', ['malbec', 'tannat', 'pacena']], [/previa|fiesta|joda|farra/, 'Para la previa conviene un combo, ya viene con mezclador y hielo.', ['combos']], [/regal|cumple|obsequi|aguinaldo/, 'Para regalar, una botella que se vea y se recuerde.', ['old parr', 'gentleman', 'don lucho', 'zacapa']], [/cena|romantic|pareja|aniversario/, 'Para una cena, un vino o un espumante rosado quedan perfectos.', ['pinot noir', 'chandon', 'mateus']], [/brind|ano nuevo|navidad|fin de ano/, 'Para el brindis, espumante bien frío.', ['chandon', 'altosama', 'freixenet']]];
const quick = () => ['¿Están abiertos ahora?', 'Algo para un asado', 'Regalo hasta Bs 500', '¿Cómo preparo un chuflay?', 'Reservar bebidas para un evento'];
export function local(q) {
  const t = norm(q), max = +(t.match(/(?:hasta|menos de|max\w*|bs\.?|presupuesto(?: de)?)\s*(\d{2,5})/) || t.match(/(\d{2,5})\s*(?:bs|bolivianos|pesos)/) || [])[1] || 0, cap = L => (max ? L.filter(p => p.p <= max).sort((a, b) => b.p - a.p) : L).filter(p => !p.x).slice(0, 3);
  if (/\b(1[0-7]|quince|dieci(seis|siete)) anos\b/.test(t) && /tengo|soy/.test(t) || /menor de edad|soy menor/.test(t)) return { text: 'Solo vendemos a mayores de 18 años, así que no puedo ayudarte con un pedido.', items: [], fixed: 1 };
  if (/\bmi pedido|seguimiento|estado del|pedido (anterior|de nuevo)/.test(t)) return { text: 'En "Mis pedidos" ves en qué va y lo podés repetir. Si algo salió mal, te paso con la sucursal.', items: [], act: 'pedidos', fixed: 1 };
  if (/evento|reserv|boda|matrimonio|quince|catering|corporativ/.test(t)) return { text: 'Te armo la reserva en un minuto: contame el tipo de evento, cuánta gente y la fecha. Te calculo una cantidad estimada y se la mando lista a la sucursal.', items: [], act: 'evento' };
  const br = BRANCHES.find(b => t.includes(norm(b.name)));
  if (/abiert|horario|hora|cierr|atienden|abren/.test(t)) return { text: (br ? [br] : BRANCHES).map(b => `${b.name}: ${status(b).text.toLowerCase()}.`).join('\n'), items: [], act: 'sucursales', fixed: 1 };
  if (/donde|direccion|ubica|sucursal|llego/.test(t) || br && t.split(' ').length < 4) return { text: (br ? [br] : BRANCHES).map(b => `${b.name}: ${b.addr}.`).join('\n'), items: [], act: 'sucursales', fixed: 1 };
  if (/humano|persona|asesor|hablar con|telefono|whatsapp|numero/.test(t)) return { text: 'Te paso con el equipo por WhatsApp. ¿Qué sucursal te queda mejor?', items: [], act: 'wa' };
  if (/delivery|envio|envian|domicilio|llevan/.test(t)) return { text: T.zones.length ? `Sí. El envío depende de tu zona: ${T.zones.slice(0, 8).map(z => `${z.n} ${z.fee ? bs(z.fee) : 'gratis'}`).join(', ')}. Elegís la zona al confirmar y ves el total completo.` : 'Sí, hacemos delivery desde las cuatro sucursales. Armás el pedido acá, elegís la más cercana y te confirman el costo de envío por WhatsApp.', items: [], fixed: 1 };
  if (/pag(o|ar|an)|qr|tarjeta|efectivo|transfer/.test(t)) return { text: T.card ? 'Pagás en línea con QR o con tarjeta, en la página segura de Libélula, o en efectivo al recibir. Nunca me mandes los datos de tu tarjeta por acá.' : 'En delivery pagás con QR desde tu banco o en efectivo al recibir. En la sucursal también con tarjeta. Nunca me mandes los datos de tu tarjeta por acá.', items: [], fixed: 1 };
  for (const [k, [r, ids]] of Object.entries(RECIPES)) if (t.includes(k)) return { text: r, items: get(ids) };
  for (const [re, txt, qs] of OCC) if (re.test(t)) { const L = qs.flatMap(x => x === 'combos' ? ALL.filter(p => p.a === 'combos') : search(x).filter(p => p.a !== 'bebidas' && parseInt(p.v) !== 187).slice(0, max ? 9 : 1)); const r = cap(L); return { text: r.length ? txt : `Con ese presupuesto te conviene mirar la tienda completa, ordenada por precio.`, items: r, act: r.length ? '' : 'tienda' }; }
  if (/barat|econom|oferta|promo|combo/.test(t)) return { text: 'Estos combos rinden bien y ya traen el hielo.', items: cap(ALL.filter(p => p.a === 'combos').sort((a, b) => a.p - b.p)) };
  if (/^(hola|buen|que tal|hey)/.test(t) && t.split(' ').length < 5) return { text: '¡Hola! Decime qué vas a brindar y te ayudo a elegir. También veo precios, horarios y reservas.', items: [] };
  if (/graci|genial|perfecto|listo/.test(t)) return { text: '¡A vos! Si querés, reviso tu pedido o te paso con una sucursal.', items: [] };
  const words = t.replace(/[^\w ]/g, ' ').split(' ').filter(w => w.length > 1 && !/^(hola|quiero|tienen|tenes|hay|algun|alguna|algo|un|una|de|del|la|el|los|las|para|precio|precios|cuanto|cuesta|cuestan|vale|esta|estan|me|que|con|busco|necesito|recomenda\w*|recomienda\w*|mejor|buen|bueno|buena|por|favor|hasta|menos|bs|bolivianos|en|y|o|su|sus|mas|regalo|bien|dame|mostrame|botella|botellas|\d+)$/.test(w));
  let L = words.length ? search(words.join(' ')) : []; if (!L.length) for (const w of words.sort((a, b) => b.length - a.length)) { L = search(w); if (L.length) break; }
  if (L.length) { const r = cap(L); if (r.length) { const w = words.length === 1 && AISLES[words[0]]; return { text: w ? `En ${w} tenemos ${L.length} opciones. Empezaría por estas:` : r.length === 1 ? 'Lo tenemos:' : max ? `Esto entra en Bs ${max}:` : 'Encontré esto:', items: r }; } return { text: `No encontré opciones por menos de Bs ${max}. La más accesible es esta:`, items: L.sort((a, b) => a.p - b.p).slice(0, 1) }; }
  if (max) return { text: `Buenas opciones hasta Bs ${max}:`, items: cap(ALL.filter(p => ['whisky', 'ron', 'gin', 'tequila', 'singani', 'espumantes'].includes(p.a))) };
  return { text: 'No estoy segura de haber entendido. Podés preguntarme por una bebida, un precio, un horario o una reserva, o te paso con una persona.', items: [], act: 'wa' };
}
const HOME = /Republica|Dharma|Chairu|1825/;
async function think(q) {
  const base = local(q), t = norm(q), max = +(t.match(/(?:hasta|menos de|max\w*|under|up to|below|bs\.?|presupuesto(?: de)?)\s*(?:bs\.?\s*)?(\d{2,5})/) || t.match(/(\d{2,5})\s*(?:bs|bolivianos|pesos)/) || [])[1] || Infinity;
  const kind = Object.keys(AISLES).filter(a => a !== 'tabaco' && new RegExp('\\b' + a.replace(/e?s$/, '')).test(t)), local1 = /bolivi|nacional|local/.test(t) && !/bolivianos/.test(t), named = ALL.filter(p => kind.includes(p.a)).sort((a, b) => (local1 ? HOME.test(b.n) - HOME.test(a.n) : 0));
  const pool = [...new Set([...named.filter(p => p.p <= max).slice(0, 18), ...base.items, ...search(q).slice(0, 12), ...norm(q).split(/\W+/).filter(w => w.length > 3).flatMap(w => search(w).slice(0, 6)), ...WORLDS.map(w => P.get(w.id)), ...ALL.filter(p => p.a === 'combos').slice(0, 5)])].filter(p => p && !p.x && p.p <= max);
  // Age and hours always come from fixed rules, never from the model.
  if (base.fixed) { await new Promise(r => setTimeout(r, 450)); return base; }
  try { const r = await fetch('/api/lia', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q, h: hist.slice(-6), ids: pool.slice(0, 30).map(p => p.id) }), signal: AbortSignal.timeout(14000) }); if (r.ok) { const j = await r.json(); return { text: j.text, items: get(j.ids), act: j.act }; } } catch { /* use the local engine */ }
  return base;
}
function bubble(html, who) { const d = document.createElement('div'); d.className = 'msg ' + who; d.innerHTML = html; log.append(d); gsap.from(d, { y: 14, scale: .94, transformOrigin: who === 'me' ? '100% 100%' : '0 100%', duration: .4, ease: 'back.out(1.8)' }); log.scrollTo({ top: 1e6, behavior: 'smooth' }); return d; }
const ACT = { pedidos: '<a class="btn sm" href="/pedidos" data-close>Ver mis pedidos</a>', evento: '<a class="btn sm" href="/eventos" data-close>Armar mi reserva</a>', sucursales: '<a class="btn sm" href="/sucursales" data-close>Ver mapas y teléfonos</a>', tienda: '<a class="btn sm" href="/tienda" data-close>Abrir la tienda</a>', wa: '' };
function answer(r) {
  const wab = r.act === 'wa' ? `<div class="was">${BRANCHES.map(b => `<a class="btn sm" target="_blank" rel="noopener" href="${wa(b.wa, 'Hola DeLicor ' + b.name + ', vengo de la web. ' + (hist.findLast(h => h.role === 'user')?.content || ''))}">${b.name}</a>`).join('')}</div>` : ACT[r.act] || '';
  bubble(`<p>${esc(r.text).replace(/\n/g, '<br>')}</p>${r.items.length ? `<ul class="recs">${r.items.map(p => `<li>${thumb(p)}<span><b>${esc(p.n)}</b><small>${[p.v, bs(p.p)].filter(Boolean).join(', ')}</small></span><button data-add="${p.id}" aria-label="Agregar ${esc(p.n)}">${icon('plus')}</button></li>`).join('')}</ul>` : ''}${wab}`, 'her');
}
export async function ask(q) {
  q = q.trim().slice(0, 400); if (!q || busy) return; busy = true; $('#lia-quick').hidden = true; bubble(`<p>${esc(q)}</p>`, 'me'); const w = bubble('<i></i><i></i><i></i>', 'her wait'); el.classList.add('thinking');
  const r = await think(q); w.remove(); el.classList.remove('thinking'); hist.push({ role: 'user', content: q }, { role: 'assistant', content: r.text }); answer(r); busy = false;
}
export function openLia(q) {
  openLayer(el, () => {}); if (!started) { started = true; const o = BRANCHES.filter(b => status(b).open).length; answer({ text: `Soy LÍA, la asistente virtual de DeLicor. ${o ? `Ahora mismo hay ${o} sucursales abiertas.` : 'Ahora estamos cerrados, pero te dejo todo listo para cuando abramos.'} ¿Qué vamos a brindar?`, items: [] }); $('#lia-quick').innerHTML = quick().map(x => `<button>${x}</button>`).join(''); }
  if (q) ask(q);
}
$('#lia-f').addEventListener('submit', e => { e.preventDefault(); const i = $('#lia-q'); ask(i.value); i.value = ''; });
$('#lia-quick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
