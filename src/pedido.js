// The order: cart, delivery details, checkout. It is saved on the server and then announced to the branch on WhatsApp.
import { $, $$, P, T, branch, bs, count, esc, icon, loadCatalog, openLayer, closeLayer, reduced, status, store, thumb, wa } from './core.js';
import { BRANCHES } from './sucursales.js';
import { LEY, message, slots } from './shared.js';
import { HIELO } from './data.js';
let cart = store.get('dl-cart', {}), step = 'items', alert = '', sending = false, key = '', keyFor = ''; const form = { mode: 'delivery', branch: 'lasalle', zone: '', addr: '', name: '', phone: '', pay: 'QR', repl: 'escribir', when: 'ahora', note: '', ...store.get('dl-form', {}) }; form.note = '';
const el = $('#cart'), body = $('#cart-body'), foot = $('#cart-foot');
const lines = () => Object.entries(cart).map(([id, q]) => [P.get(+id), q]).filter(x => x[0] && !x[0].x);
export const total = () => Math.round(lines().reduce((s, [p, q]) => s + p.p * q, 0) * 100) / 100;
export const units = () => lines().reduce((s, [, q]) => s + q, 0);
export const inCart = id => cart[id] || 0;
const say = m => { $('#live').textContent = m; };
const saved = () => { store.set('dl-cart', cart); badge(); dispatchEvent(new Event('cart')); };
export function badge() { const n = units(), t = bs(total()); $$('[data-count]').forEach(b => { b.textContent = n; b.hidden = !n; }); $$('[data-total]').forEach(b => { b.textContent = n ? t : ''; }); $('[data-units]').textContent = n === 1 ? '1 producto' : n + ' productos'; $('#bar').hidden = !n; document.documentElement.classList.toggle('has', !!n); }
export function add(id, q = 1, from) {
  const p = P.get(+id); if (!p || p.x) return false; cart[id] = Math.min(99, (cart[id] || 0) + q); saved(); if (el.classList.contains('on')) render(); say(`${p.n} agregado al pedido`); count('agregar'); if (from && !reduced) fly(from); return true;
}
function fly(from) {
  const t = [$('#cart-btn'), $('#bar')].map(x => x.getBoundingClientRect()).find(r => r.width && r.bottom > 0 && r.top < innerHeight), r = from.getBoundingClientRect(); if (!t || !from.animate || !r.width) return;
  const c = from.cloneNode(); Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 90, pointerEvents: 'none' }); document.body.append(c);
  c.animate([{ transform: 'none' }, { transform: `translate(${t.left + 30 - r.left - r.width / 2}px,${t.top + t.height / 2 - r.top - r.height / 2}px) scale(.15)`, opacity: .6 }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.6)' }).onfinish = () => c.remove();
}
// Puts a past order back in the cart; returns the names that are no longer available.
export function again(items) { const gone = []; for (const x of items) { const p = P.get(x.id); if (p && !p.x) cart[x.id] = Math.min(99, (cart[x.id] || 0) + x.q); else gone.push(x.n); } saved(); alert = gone.length ? `Ya no hay: ${gone.join(', ')}. El resto está en tu pedido.` : ''; openCart(true); }

/* ---------- where ---------- */
const zone = () => form.mode === 'delivery' ? T.zones.find(z => z.n === form.zone) : null;
const here = () => branch(zone()?.b || form.branch), fee = () => form.mode === 'recojo' ? 0 : zone() ? zone().fee : null;
const mins = z => z?.max ? (z.min && z.min !== z.max ? `${z.min} a ${z.max} min` : `${z.max} min`) : '';
export function placeText() { const z = zone(); if (form.mode === 'recojo') return `Lo recogés en ${here().name}. ${status(here()).text}.`; if (z) return [`Llega a ${z.n}`, mins(z) && `en ${mins(z)}`, z.fee ? `envío ${bs(z.fee)}` : 'envío gratis'].filter(Boolean).join(', '); return T.zones.length ? 'Elegí tu zona y te mostramos el costo y el tiempo de envío.' : `Delivery desde ${here().name}. El envío se confirma por WhatsApp.`; }
export function where() { const z = zone(), b = here(); $('[data-w1]').textContent = form.mode === 'recojo' ? `Recogés en ${b.name}` : z ? z.n : T.zones.length ? 'Elegí tu zona' : `Te atiende ${b.name}`; $('[data-w2]').textContent = form.mode === 'recojo' || !z ? status(b).text : [mins(z) && `Llega en ${mins(z)}`, z.fee ? `envío ${bs(z.fee)}` : 'envío gratis'].filter(Boolean).join(', '); }
const radio = (n, v, t, s = '', dis) => `<label class="op"><input type="radio" name="${n}" value="${v}" ${form[n] === v ? 'checked' : ''} ${dis ? 'disabled' : ''}><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></label>`;
const err = (id, t) => `<p class="err" id="${id}-e" hidden>${t}</p>`;
const branches = () => `<fieldset><legend>${form.mode === 'recojo' ? 'Dónde lo recogés' : 'Sucursal más cercana'}</legend><div class="ops">${BRANCHES.map(b => radio('branch', b.id, b.name, status(b).text)).join('')}</div></fieldset>`;
function placeHTML(id) {
  const Z = T.zones, d = form.mode === 'delivery';
  return `<fieldset><legend class="sr">Entrega</legend><div class="ops">${radio('mode', 'delivery', 'Delivery', 'A tu puerta')}${radio('mode', 'recojo', 'Paso a recoger', 'Sin costo')}</div></fieldset>
  ${d && Z.length ? `<label class="f">Tu zona<select name="zone" id="${id}-zone"><option value="">Elegí tu zona</option>${Z.map(z => `<option value="${esc(z.n)}" ${form.zone === z.n ? 'selected' : ''}>${esc(z.n)}, ${z.fee ? bs(z.fee) : 'gratis'}</option>`).join('')}<option value="otra" ${form.zone === 'otra' ? 'selected' : ''}>Otra zona, a confirmar</option></select></label>${err(id + '-zone', 'Elegí tu zona para calcular el envío.')}` : ''}
  ${!d || !Z.length || form.zone === 'otra' ? branches() : ''}${d ? `<label class="f">Dirección<input name="addr" id="${id}-addr" autocomplete="street-address" maxlength="240" placeholder="Calle, número y referencia" value="${esc(form.addr)}"></label>${err(id + '-addr', 'Necesitamos la dirección para el delivery.')}` : ''}`;
}
function read(f) { for (const [k, v] of new FormData(f)) if (k !== 'age' && k in form) form[k] = v; const { note, when, ...keep } = form; store.set('dl-form', keep); }
export function openPlace() { const f = $('#place-in'); const draw = () => { f.innerHTML = placeHTML('pl') + `<p class="note" role="status">${esc(placeText())}</p>`; }; draw(); f.oninput = e => { read(f); if (e.target.name !== 'addr') { const n = e.target.name, v = e.target.value; draw(); refocus(f, n, v); } where(); }; f.onsubmit = e => { e.preventDefault(); closeLayer($('#place')); }; openLayer($('#place'), () => { where(); dispatchEvent(new Event('cart')); }); }
const refocus = (r, n, v) => ($(`[name="${n}"][value="${CSS.escape(v)}"]`, r) || $(`select[name="${n}"]`, r))?.focus({ preventScroll: true });

/* ---------- cart and checkout ---------- */
export function openCart(keepAlert) { step = 'items'; if (keepAlert !== true) alert = ''; render(); openLayer(el); }
const row = ([p, q]) => `<li class="ci"><span class="ci-im">${thumb(p)}</span><div><b>${esc(p.n)}</b><small>${esc([p.v, q > 1 && bs(p.p) + ' c/u'].filter(Boolean).join(', '))}</small><div class="qty"><button data-q="-1" data-id="${p.id}" aria-label="Quitar uno de ${esc(p.n)}">${icon(q > 1 ? 'minus' : 'trash')}</button><output>${q}</output><button data-q="1" data-id="${p.id}" aria-label="Agregar uno de ${esc(p.n)}">${icon('plus')}</button></div></div><strong>${bs(p.p * q)}</strong></li>`;
export const totals = () => { const f = fee(), t = total(); return `<dl class="tot"><div><dt>Productos</dt><dd>${bs(t)}</dd></div>${form.mode === 'recojo' ? '' : `<div><dt>Envío${zone() ? ' a ' + esc(zone().n) : ''}</dt><dd>${f == null ? (T.zones.length && form.zone !== 'otra' ? 'elegí tu zona' : 'a confirmar') : f ? bs(f) : 'gratis'}</dd></div>`}<div class="sum"><dt>${f == null ? 'Total sin envío' : 'Total'}</dt><dd>${bs(t + (f || 0))}</dd></div></dl>`; };
const note = () => alert ? `<p class="alert" role="alert">${esc(alert)}</p>` : '';
export function render() {
  const L = lines(), y = body.scrollTop; $('#cart-title').textContent = step === 'items' ? 'Tu pedido' : 'Entrega y pago'; $('#cart-back').hidden = step === 'items';
  if (!L.length) { step = 'items'; body.innerHTML = note() + `<div class="empty"><h3>Tu pedido está vacío</h3><p>Elegí una botella o pedile una idea a LÍA.</p><a class="btn" href="/tienda" data-close>Ir a la tienda</a></div>`; foot.innerHTML = ''; return; }
  if (step === 'items') {
    const ice = P.get(HIELO); body.innerHTML = `${note()}<ul>${L.map(row).join('')}</ul>${cart[HIELO] || !ice || ice.x || !L.some(([p]) => p.a !== 'otros' && p.a !== 'tabaco') ? '' : `<button class="upsell" data-ice>${thumb(ice)}<span><b>¿Y el hielo?</b><small>Bolsa de 2 kg, ${bs(ice.p)}</small></span>${icon('plus')}</button>`}`;
    foot.innerHTML = `${totals()}<button class="btn big" data-next>Continuar</button>`;
  } else {
    const b = here(), open = status(b).open, D = slots(b); if (!open && form.when === 'ahora' || form.when !== 'ahora' && !D.some(d => form.when.startsWith(d.day) && d.hours.includes(form.when.slice(11)))) form.when = open ? 'ahora' : D[0] ? `${D[0].day}T${D[0].hours[0]}` : 'ahora';
    const P0 = form.mode === 'recojo' ? [['QR', 'QR', 'Desde tu banco'], ['Efectivo', 'Efectivo', 'En la sucursal'], ['Tarjeta', 'Tarjeta', 'En la sucursal']] : [['QR', 'QR', 'Desde tu banco'], ['Efectivo', 'Efectivo', 'Al recibir']]; if (!P0.some(x => x[0] === form.pay)) form.pay = 'QR'; const later = form.when !== 'ahora', day = D.find(d => form.when.startsWith(d.day)) || D[0];
    body.innerHTML = `${note()}<form id="co" novalidate><h3>Dónde</h3>${placeHTML('co')}
    <h3>Cuándo</h3><fieldset><legend class="sr">Cuándo</legend><div class="ops"><label class="op"><input type="radio" name="now" value="1" ${later ? '' : 'checked'} ${open ? '' : 'disabled'}><span><b>Ahora</b><small>${open ? mins(zone()) || 'Lo antes posible' : `${b.name}: ${status(b).text.toLowerCase()}`}</small></span></label><label class="op"><input type="radio" name="now" value="0" ${later ? 'checked' : ''}><span><b>Programar</b><small>Elegí día y hora</small></span></label></div></fieldset>${later && day ? `<div class="two"><label class="f">Día<select name="day">${D.map(d => `<option value="${d.day}" ${d === day ? 'selected' : ''}>${d.name}</option>`).join('')}</select></label><label class="f">Hora<select name="hour">${day.hours.map(h => `<option ${form.when.endsWith(h) ? 'selected' : ''}>${h}</option>`).join('')}</select></label></div>` : ''}
    <h3>Quién recibe</h3><label class="f">Nombre<input id="co-name" name="name" autocomplete="name" maxlength="80" value="${esc(form.name)}"></label>${err('co-name', 'Escribí tu nombre.')}<label class="f">Celular<input id="co-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="70012345" value="${esc(form.phone)}"></label>${err('co-phone', 'Escribí un celular de 8 números. Si es de otro país, con + y el código.')}
    <h3>Pago</h3><fieldset><legend class="sr">Pago</legend><div class="ops">${P0.map(x => radio('pay', ...x)).join('')}</div></fieldset>
    <h3>Si algo se agota</h3><fieldset><legend class="sr">Si algo se agota</legend><div class="ops">${radio('repl', 'escribir', 'Escribime')}${radio('repl', 'cambiar', 'Cambialo por algo similar')}</div></fieldset>
    <label class="f">Nota, si hace falta<input name="note" maxlength="300" value="${esc(form.note)}" placeholder="Tocar timbre, cambio de Bs 200"></label>
    <label class="ck"><input type="checkbox" id="co-age" name="age" ${form.age ? 'checked' : ''}><span>Tengo 18 años o más y voy a mostrar mi carnet al recibir.</span></label>${err('co-age', 'Confirmá que sos mayor de edad.')}<p class="law sm">${LEY}</p><p class="note">Al confirmar aceptás las <a href="/terminos" target="_blank">condiciones de venta</a> y la <a href="/privacidad" target="_blank">política de privacidad</a>.</p></form>`;
    foot.innerHTML = `${totals()}<button class="btn big" id="co-go" ${sending ? 'disabled' : ''}>${sending ? 'Enviando…' : 'Confirmar pedido'}</button><div id="co-alt"></div>`; body.scrollTop = y;
  }
}
const phoneOk = v => { v = v.replace(/[^\d+]/g, ''); return /^(\+?591)?[2-7]\d{7}$/.test(v) || /^\+\d{8,15}$/.test(v); };
const snap = () => ({ items: lines().map(([p, q]) => ({ id: p.id, n: p.n, v: p.v, p: p.p, q })), mode: form.mode, branch: here().id, zone: zone()?.n || (form.zone === 'otra' ? 'otra' : ''), fee: fee(), sub: total(), addr: form.addr.trim(), name: form.name.trim(), phone: form.phone.trim(), when: form.when, pay: form.pay, repl: form.repl, note: form.note.trim() });
const uuid = () => crypto.randomUUID?.() || [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
async function send() {
  if (sending) return; read($('#co')); form.age = $('#co-age').checked; const bad = [], chk = (id, ok) => { const i = $('#' + id), e = $(`#${id}-e`); if (!i || !e) return; e.hidden = ok; i.setAttribute('aria-invalid', !ok); if (!ok) { i.setAttribute('aria-describedby', id + '-e'); bad.push(i); } };
  chk('co-zone', form.mode === 'recojo' || !T.zones.length || !!form.zone); chk('co-addr', form.mode === 'recojo' || !!form.addr.trim()); chk('co-name', !!form.name.trim()); chk('co-phone', phoneOk(form.phone)); chk('co-age', form.age); if (bad.length) { bad[0].focus(); bad[0].scrollIntoView({ block: 'center' }); return; }
  const o = snap(), sig = JSON.stringify(o); if (sig !== keyFor) { key = uuid(); keyFor = sig; } sending = true; alert = ''; const go = $('#co-go'); go.disabled = true; go.textContent = 'Enviando…'; let r, j;
  try { r = await fetch('/api/orders', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...o, items: o.items.map(i => [i.id, i.q]), age: true, key }), signal: AbortSignal.timeout(15000) }); j = await r.json(); } catch { r = null; }
  sending = false;
  if (r?.ok) { store.set('dl-orders', [{ token: j.token, code: j.code, at: j.at, total: j.total, fee: j.fee, items: j.items.map(({ id, n, q }) => ({ id, n, q })), me: { name: o.name, phone: o.phone, addr: o.addr, note: o.note } }, ...store.get('dl-orders', []).filter(x => x.token !== j.token)].slice(0, 30)); cart = {}; form.note = ''; form.when = 'ahora'; form.age = false; key = keyFor = ''; saved(); closeLayer(el); dispatchEvent(new CustomEvent('go', { detail: '/pedido/' + j.token })); return; }
  if (r?.status === 409) { if (j.gone) for (const i of j.gone) delete cart[i]; try { await loadCatalog(); } catch { /* keeps the last one */ } alert = j.error; if (j.gone || j.prices) step = 'items'; saved(); render(); body.scrollTop = 0; return; }
  if (r && r.status < 500 && r.status !== 429) { alert = j.error; render(); body.scrollTop = 0; return; }
  // The order must reach the branch even if our server does not answer.
  render(); $('#co-alt').innerHTML = `<p class="alert" role="alert">No pudimos guardar el pedido en la página. Mandalo directo a la sucursal:</p><a class="btn big wa" target="_blank" rel="noopener" href="${wa(here().wa, message(o, here()))}">${icon('wa')}Enviar por WhatsApp</a>`;
}
el.addEventListener('input', e => {
  const f = $('#co'); if (!f) return; const n = e.target.name, v = e.target.value; if (n === 'now') form.when = v === '1' ? 'ahora' : 'x'; if (n === 'day') { const d = slots(here()).find(d => d.day === v); form.when = `${v}T${d.hours[0]}`; } if (n === 'hour') form.when = form.when.slice(0, 11) + v; if (n === 'age') form.age = e.target.checked; read(f);
  if (n === 'now' && v === '0') { const d = slots(here())[0]; form.when = d ? `${d.day}T${d.hours[0]}` : 'ahora'; } if (['mode', 'zone', 'branch', 'now', 'day'].includes(n)) { render(); refocus(f.isConnected ? f : $('#co'), n, v); where(); }
});
el.addEventListener('submit', e => { e.preventDefault(); send(); });
el.addEventListener('click', e => {
  const t = e.target.closest('[data-q],[data-ice],[data-next],#cart-back,#co-go'); if (!t) return;
  if (t.dataset.q) { const { id } = t.dataset; cart[id] += +t.dataset.q; if (cart[id] < 1) delete cart[id]; alert = ''; saved(); render(); ($(`[data-id="${id}"][data-q="${t.dataset.q}"]`, body) || $('button', body) || $('button', el))?.focus({ preventScroll: true }); }
  else if ('ice' in t.dataset) add(HIELO); else if ('next' in t.dataset) { step = 'co'; alert = ''; render(); body.scrollTop = 0; count('pagar'); $('#cart-back').focus(); } else if (t.id === 'cart-back') { step = 'items'; render(); } else send();
});
// Side column of the home page on computers
export function column() { const L = lines(); return `<h2>Tu pedido</h2>${L.length ? `<ul class="col-l">${L.slice(0, 6).map(([p, q]) => `<li>${thumb(p)}<span><b>${esc(p.n)}</b><small>${esc([p.v, q + (q === 1 ? ' unidad' : ' unidades')].filter(Boolean).join(', '))}</small></span><b>${bs(p.p * q)}</b></li>`).join('')}</ul>${L.length > 6 ? `<p class="note">Y ${L.length - 6} más</p>` : ''}${totals()}<button class="btn big" data-cart>Continuar</button>` : '<p class="note">Tocá un precio para sumar esa botella.</p>'}`; }
