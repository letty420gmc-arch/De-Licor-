// The order: cart, delivery details and payment. It is saved on the server, so it has a number and can be paid and followed online.
import { $, $$, P, T, branch, bs, count, esc, icon, loadCatalog, openLayer, closeLayer, reduced, status, store, thumb, wa } from './core.js';
import { BRANCHES, HIELO, TINT } from './data.js';
import { LEY, message, slots } from './shared.js';
import { gsap } from 'gsap';
let cart = store.get('dl-cart', {}), step = 'items', alert = '', sending = false, key = '', keyFor = ''; const form = { mode: 'delivery', branch: 'lasalle', zone: '', addr: '', name: '', phone: '', pay: 'QR', repl: 'escribir', when: 'ahora', note: '', ...store.get('dl-form', {}) }; form.note = ''; form.age = false; form.when = 'ahora';
const el = $('#cart'), body = $('#cart-body'), foot = $('#cart-foot');
const lines = () => Object.entries(cart).map(([id, q]) => [P.get(+id), q]).filter(x => x[0] && !x[0].x);
export const total = () => Math.round(lines().reduce((s, [p, q]) => s + p.p * q, 0) * 100) / 100;
const units = () => lines().reduce((s, [, q]) => s + q, 0);
const save = () => { store.set('dl-cart', cart); badge(); };
export function badge() { const n = units(); $$('[data-count]').forEach(b => { b.textContent = n; b.hidden = !n; }); }
export function add(id, q = 1, from) {
  const p = P.get(+id); if (!p || p.x) return; cart[id] = Math.min(99, (cart[id] || 0) + q); save(); if (el.classList.contains('on')) render();
  $('#live').textContent = `${p.n} agregado al pedido`; count('agregar'); if (from && !reduced) fly(from);
}
function fly(from) {
  const t = $('#cart-btn').getBoundingClientRect(), r = from.getBoundingClientRect(), c = from.cloneNode(true), w = Math.min(r.width, 200), h = Math.min(r.height, 260);
  c.removeAttribute('id'); Object.assign(c.style, { position: 'fixed', left: r.left + r.width / 2 - w / 2 + 'px', top: r.top + r.height / 2 - h / 2 + 'px', width: w + 'px', height: h + 'px', margin: 0, zIndex: 90, pointerEvents: 'none', objectFit: 'contain', transform: 'none', opacity: 1 }); document.body.append(c);
  gsap.to(c, { x: t.left + t.width / 2 - r.left - r.width / 2, duration: .75, ease: 'power2.in' }); gsap.to(c, { y: t.top + t.height / 2 - r.top - r.height / 2, scale: .12, rotation: 25, duration: .75, ease: 'back.in(1.1)', onComplete() { c.remove(); gsap.fromTo('#cart-btn', { scale: 1.25 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); } });
}
// Puts a past order back in the cart and says what is no longer available.
export function again(items) { const gone = []; for (const x of items) { const p = P.get(x.id); if (p && !p.x) cart[x.id] = Math.min(99, (cart[x.id] || 0) + x.q); else gone.push(x.n); } save(); alert = gone.length ? `Ya no hay: ${gone.join(', ')}. El resto está en tu pedido.` : ''; openCart(true); }
export function openCart(keep) { step = 'items'; if (keep !== true) alert = ''; render(); openLayer(el); }

/* ---------- where, when, how ---------- */
const zone = () => form.mode === 'delivery' ? T.zones.find(z => z.n === form.zone) : null, here = () => branch(zone()?.b || form.branch), fee = () => form.mode === 'recojo' ? 0 : zone() ? zone().fee : null;
const mins = z => z?.max ? (z.min && z.min !== z.max ? `${z.min} a ${z.max} min` : `${z.max} min`) : '';
const opt = (n, v, t, s = '', ic = '') => `<label class="opt"><input type="radio" name="${n}" value="${v}" ${form[n] === v ? 'checked' : ''}><span>${ic ? icon(ic) : ''}<b>${t}</b><small>${s}</small></span></label>`, seg = (n, L) => `<div class="seg">${L.map(([v, t, on = form[n] === v, dis]) => `<label><input type="radio" name="${n}" value="${v}" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</div>`;
const err = (id, t) => `<p class="err" id="${id}-e" hidden>${t}</p>`, note = () => alert ? `<p class="alert" role="alert">${esc(alert)}</p>` : '';
// Without the online payment, cards are only taken at the branch counter.
const pays = () => [['QR', 'QR', T.card ? 'Se confirma solo' : 'Desde la app de tu banco', 'qr'], ...(T.card ? [['Tarjeta', 'Tarjeta', 'Débito o crédito, en línea', 'card']] : form.mode === 'recojo' ? [['Tarjeta', 'Tarjeta', 'En la sucursal', 'card']] : []), ['Efectivo', 'Efectivo', form.mode === 'recojo' ? 'En la sucursal' : 'Al recibir', 'cash']];
const totals = () => { const f = fee(), t = total(); return `<dl class="sums"><div><dt>Productos</dt><dd>${bs(t)}</dd></div>${form.mode === 'recojo' ? '' : `<div><dt>Envío${zone() ? ' a ' + esc(zone().n) : ''}</dt><dd>${f == null ? (T.zones.length && form.zone !== 'otra' ? 'elegí tu zona' : 'a confirmar') : f ? bs(f) : 'gratis'}</dd></div>`}</dl><p class="tot"><span>${f == null ? 'Total sin envío' : 'Total'}</span><b>${bs(t + (f || 0))}</b></p>`; };
const row = ([p, q]) => `<li class="ci"><span class="ci-im" style="--t:${TINT[p.a]}">${thumb(p)}</span><div><b>${esc(p.n)}</b><small>${esc(p.v || '')}</small><div class="qty"><button data-q="-1" data-id="${p.id}" aria-label="Quitar uno de ${esc(p.n)}">${icon(q > 1 ? 'minus' : 'trash')}</button><output>${q}</output><button data-q="1" data-id="${p.id}" aria-label="Agregar uno de ${esc(p.n)}">${icon('plus')}</button></div></div><strong>${bs(p.p * q)}</strong></li>`;
function render() {
  const L = lines(), y = body.scrollTop; $('#cart-title').textContent = step === 'items' ? 'Tu pedido' : 'Entrega y pago';
  if (!L.length) { step = 'items'; body.innerHTML = `${note()}<div class="empty"><h3>Todavía no hay nada servido</h3><p>Elegí una botella o pedile una idea a LÍA.</p><a class="btn" href="/tienda" data-close>Ir a la tienda</a></div>`; foot.innerHTML = ''; return; }
  if (step === 'items') {
    const ice = P.get(HIELO);
    body.innerHTML = `${note()}<ul>${L.map(row).join('')}</ul>${cart[HIELO] || !ice || ice.x ? '' : `<button class="upsell" data-ice>${thumb(ice)}<span><b>¿Y el hielo?</b><small>Bolsa de 2 kg, ${bs(ice.p)}</small></span>${icon('plus')}</button>`}`;
    foot.innerHTML = `<p class="tot"><span>Total de productos</span><b>${bs(total())}</b></p><button class="btn big" data-next>Continuar</button>`; return;
  }
  const d = form.mode === 'delivery', Z = T.zones, b = here(), st = status(b), D = slots(b), W = pays(); if (!W.some(x => x[0] === form.pay)) form.pay = 'QR';
  if (!st.open && form.when === 'ahora' || form.when !== 'ahora' && !D.some(x => form.when.startsWith(x.day) && x.hours.includes(form.when.slice(11)))) form.when = st.open ? 'ahora' : D[0] ? `${D[0].day}T${D[0].hours[0]}` : 'ahora';
  const later = form.when !== 'ahora', day = D.find(x => form.when.startsWith(x.day)) || D[0];
  body.innerHTML = `${note()}<form id="co" novalidate>${seg('mode', [['delivery', 'Delivery'], ['recojo', 'Paso a recoger']])}
  ${d && Z.length ? `<label class="f">Tu zona<select name="zone" id="co-zone"><option value="">Elegí tu zona</option>${Z.map(z => `<option value="${esc(z.n)}" ${form.zone === z.n ? 'selected' : ''}>${esc(z.n)}, ${z.fee ? bs(z.fee) : 'gratis'}</option>`).join('')}<option value="otra" ${form.zone === 'otra' ? 'selected' : ''}>Otra zona, a confirmar</option></select></label>${err('co-zone', 'Elegí tu zona para calcular el envío.')}` : ''}
  ${d ? `<label class="f">Dirección de entrega<input id="co-addr" name="addr" autocomplete="street-address" maxlength="240" placeholder="Calle, número, referencia" value="${esc(form.addr)}"></label>${err('co-addr', 'Necesitamos la dirección para el delivery.')}` : ''}
  ${!d || !Z.length || form.zone === 'otra' ? `<fieldset><legend>${d ? 'Sucursal más cercana' : 'Dónde lo recogés'}</legend><div class="opts">${BRANCHES.map(x => opt('branch', x.id, x.name, status(x).text)).join('')}</div></fieldset>` : ''}
  <fieldset><legend>Cuándo</legend>${seg('now', [['1', st.open ? mins(zone()) || 'Ahora' : 'Cerrado ahora', !later, !st.open], ['0', 'Programar', later]])}${later && day ? `<div class="two"><label class="f">Día<select name="day">${D.map(x => `<option value="${x.day}" ${x === day ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label><label class="f">Hora<select name="hour">${day.hours.map(h => `<option ${form.when.endsWith(h) ? 'selected' : ''}>${h}</option>`).join('')}</select></label></div>` : ''}</fieldset>
  <fieldset><legend>Cómo querés pagar</legend><div class="opts" id="co-pay">${W.map(x => opt('pay', ...x)).join('')}</div>${T.card || !d ? '' : '<p class="note">Con tarjeta podés pagar en la sucursal.</p>'}</fieldset>
  <div class="two"><label class="f">Tu nombre<input id="co-name" name="name" autocomplete="name" maxlength="80" value="${esc(form.name)}"></label><label class="f">Tu celular<input id="co-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="70012345" value="${esc(form.phone)}"></label></div>${err('co-name', 'Escribí tu nombre para preparar el pedido.')}${err('co-phone', 'Escribí un celular de 8 números. Si es de otro país, con + y el código.')}
  <fieldset><legend>Si algo se agota</legend>${seg('repl', [['escribir', 'Escribime'], ['cambiar', 'Cambialo por algo similar']])}</fieldset>
  <label class="f">Nota, si hace falta<input name="note" maxlength="300" placeholder="Tocar timbre, cambio de Bs 200" value="${esc(form.note)}"></label>
  <label class="ck"><input type="checkbox" id="co-age" name="age" ${form.age ? 'checked' : ''}><span>Tengo 18 años o más y voy a mostrar mi carnet al recibir.</span></label>${err('co-age', 'Confirmá que sos mayor de edad para continuar.')}
  <p class="law">${LEY}</p><p class="note">Al confirmar aceptás los <a href="/terminos" target="_blank">términos y condiciones</a> y la <a href="/privacidad" target="_blank">política de privacidad</a>.</p><button type="button" class="link" data-back>Volver al pedido</button></form>`;
  const pay = form.pay !== 'Efectivo' && (T.card || form.pay === 'QR'); foot.innerHTML = `${totals()}<button class="btn big" id="co-go" ${sending ? 'disabled' : ''}>${sending ? 'Guardando…' : pay && fee() != null ? (form.pay === 'QR' ? 'Confirmar y pagar con QR' : 'Confirmar y pagar con tarjeta') : 'Confirmar pedido'}</button><div id="co-alt"></div>`; body.scrollTop = y;
}
function read(f) { for (const [k, v] of new FormData(f)) if (k !== 'age' && k in form) form[k] = v; const { note, when, age, ...keep } = form; store.set('dl-form', keep); }
const phoneOk = v => { v = v.replace(/[^\d+]/g, ''); return /^(\+?591)?[2-7]\d{7}$/.test(v) || /^\+\d{8,15}$/.test(v); };
const snap = () => ({ items: lines().map(([p, q]) => ({ id: p.id, n: p.n, v: p.v, p: p.p, q })), mode: form.mode, branch: here().id, zone: zone()?.n || (form.zone === 'otra' ? 'otra' : ''), fee: fee(), sub: total(), addr: form.addr.trim(), name: form.name.trim(), phone: form.phone.trim(), when: form.when, pay: form.pay, repl: form.repl, note: form.note.trim() });
const uuid = () => crypto.randomUUID?.() || [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
async function send() {
  if (sending) return; read($('#co')); form.age = $('#co-age').checked; const bad = [], chk = (id, ok) => { const i = $('#' + id), e = $(`#${id}-e`); if (!i || !e) return; e.hidden = ok; i.setAttribute('aria-invalid', !ok); if (!ok) { i.setAttribute('aria-describedby', id + '-e'); bad.push(i); } };
  chk('co-zone', form.mode === 'recojo' || !T.zones.length || !!form.zone); chk('co-addr', form.mode === 'recojo' || !!form.addr.trim()); chk('co-name', !!form.name.trim()); chk('co-phone', phoneOk(form.phone)); chk('co-age', form.age); if (bad.length) { bad[0].focus(); bad[0].scrollIntoView({ block: 'center' }); return; }
  const o = snap(), sig = JSON.stringify(o); if (sig !== keyFor) { key = uuid(); keyFor = sig; } sending = true; alert = ''; const go = $('#co-go'); go.disabled = true; go.textContent = 'Guardando…'; let r, j;
  try { r = await fetch('/api/orders', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...o, items: o.items.map(i => [i.id, i.q]), age: true, key }), signal: AbortSignal.timeout(15000) }); j = await r.json(); } catch { r = null; }
  sending = false;
  if (r?.ok) { store.set('dl-orders', [{ token: j.token, code: j.code, at: j.at, total: j.total, fee: j.fee, items: j.items.map(({ id, n, q }) => ({ id, n, q })), me: { name: o.name, phone: o.phone, addr: o.addr, note: o.note } }, ...store.get('dl-orders', []).filter(x => x.token !== j.token)].slice(0, 30)); cart = {}; form.note = ''; form.when = 'ahora'; form.age = false; key = keyFor = ''; save(); closeLayer(el); dispatchEvent(new CustomEvent('go', { detail: '/pedido/' + j.token })); return; }
  if (r?.status === 409) { if (j.gone) for (const i of j.gone) delete cart[i]; try { await loadCatalog(); } catch { /* keeps the last one */ } alert = j.error; if (j.gone || j.prices) step = 'items'; save(); render(); body.scrollTop = 0; return; }
  if (r && r.status < 500 && r.status !== 429) { alert = j.error; render(); body.scrollTop = 0; return; }
  // The order must reach the branch even if our server does not answer.
  render(); $('#co-alt').innerHTML = `<p class="alert" role="alert">No pudimos guardar el pedido en la página. Mandalo directo a la sucursal:</p><a class="btn big wa" target="_blank" rel="noopener" href="${esc(wa(here().wa, message(o, here())))}">${icon('wa')}Enviar por WhatsApp</a>`;
}
el.addEventListener('input', e => {
  const f = $('#co'); if (!f) return; const n = e.target.name, v = e.target.value; if (n === 'now') { const x = slots(here())[0]; form.when = v === '1' || !x ? 'ahora' : `${x.day}T${x.hours[0]}`; } if (n === 'day') { const x = slots(here()).find(x => x.day === v); form.when = `${v}T${x.hours[0]}`; } if (n === 'hour') form.when = form.when.slice(0, 11) + v; if (n === 'age') form.age = e.target.checked; read(f);
  if (['mode', 'zone', 'branch', 'now', 'day', 'pay'].includes(n)) { render(); ($(`#co [name="${n}"][value="${CSS.escape(v)}"]`) || $(`#co select[name="${n}"]`))?.focus({ preventScroll: true }); }
});
el.addEventListener('submit', e => { e.preventDefault(); send(); });
el.addEventListener('click', e => {
  const t = e.target.closest('[data-q],[data-ice],[data-next],[data-back],#co-go'); if (!t) return;
  if (t.dataset.q) { const { id } = t.dataset; cart[id] += +t.dataset.q; if (cart[id] < 1) delete cart[id]; alert = ''; save(); render(); ($(`[data-id="${id}"][data-q="${t.dataset.q}"]`, body) || $('button', body) || $('button', el))?.focus({ preventScroll: true }); }
  else if ('ice' in t.dataset) add(HIELO); else if ('next' in t.dataset) { step = 'co'; alert = ''; render(); body.scrollTop = 0; count('pagar'); $('#co input:checked').focus({ preventScroll: true }); } else if ('back' in t.dataset) { step = 'items'; render(); $('[data-next]').focus(); } else send();
});
