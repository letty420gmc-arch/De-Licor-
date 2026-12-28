import { $, $$, P, bs, branch, esc, icon, openLayer, reduced, status, store, thumb, wa } from './core.js';
import { BRANCHES, HIELO, TINT } from './data.js';
import { gsap } from 'gsap';
let cart = store.get('dl-cart', {}); const form = store.get('dl-form', { mode: 'delivery', branch: 'lasalle', pay: 'QR' });
const el = $('#cart'), body = $('#cart-body'), foot = $('#cart-foot'); let step = 'items';
const lines = () => Object.entries(cart).map(([id, q]) => [P.get(+id), q]).filter(x => x[0] && !x[0].x);
export const total = () => lines().reduce((s, [p, q]) => s + p.p * q, 0);
const count = () => lines().reduce((s, [, q]) => s + q, 0);
const save = () => { store.set('dl-cart', cart); badge(); };
export function badge() { $$('[data-count]').forEach(b => { b.textContent = count(); b.hidden = !count(); }); }
export function add(id, q = 1, from) {
  if (!P.has(+id) || P.get(+id).x) return; cart[id] = Math.min(99, (cart[id] || 0) + q); save(); if (el.classList.contains('on')) render();
  $('#live').textContent = `${P.get(+id).n} agregado al pedido`;
  if (from && !reduced) fly(from);
}
function fly(from) {
  const t = $('#cart-btn').getBoundingClientRect(), r = from.getBoundingClientRect(), c = from.cloneNode(true), w = Math.min(r.width, 200), h = Math.min(r.height, 260);
  c.removeAttribute('id'); Object.assign(c.style, { position: 'fixed', left: r.left + r.width / 2 - w / 2 + 'px', top: r.top + r.height / 2 - h / 2 + 'px', width: w + 'px', height: h + 'px', margin: 0, zIndex: 90, pointerEvents: 'none', objectFit: 'contain', transform: 'none', opacity: 1 }); document.body.append(c);
  gsap.to(c, { x: t.left + t.width / 2 - r.left - r.width / 2, duration: .75, ease: 'power2.in' }); gsap.to(c, { y: t.top + t.height / 2 - r.top - r.height / 2, scale: .12, rotation: 25, duration: .75, ease: 'back.in(1.1)', onComplete() { c.remove(); gsap.fromTo('#cart-btn', { scale: 1.25 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); } });
}
export function openCart() { step = 'items'; render(); openLayer(el); }
const row = ([p, q]) => `<li class="ci"><span class="ci-im" style="--t:${TINT[p.a]}">${thumb(p)}</span><div><b>${esc(p.n)}</b><small>${esc(p.v || '')}</small><div class="qty"><button data-q="-1" data-id="${p.id}" aria-label="Quitar uno">${icon(q > 1 ? 'minus' : 'trash')}</button><output>${q}</output><button data-q="1" data-id="${p.id}" aria-label="Agregar uno">${icon('plus')}</button></div></div><strong>${bs(p.p * q)}</strong></li>`;
function render() {
  const L = lines(); $('#cart-title').textContent = step === 'items' ? 'Tu pedido' : '¿Cómo lo recibís?';
  if (!L.length) { body.innerHTML = `<div class="empty"><h3>Todavía no hay nada servido</h3><p>Elegí una botella o pedile una idea a LÍA.</p><a class="btn" href="/tienda" data-close>Ir a la tienda</a></div>`; foot.innerHTML = ''; return; }
  if (step === 'items') {
    const ice = P.get(HIELO);
    body.innerHTML = `<ul>${L.map(row).join('')}</ul>${cart[HIELO] || !ice || ice.x ? '' : `<button class="upsell" data-ice>${thumb(ice)}<span><b>¿Y el hielo?</b><small>Bolsa de 2 kg, ${bs(ice.p)}</small></span>${icon('plus')}</button>`}`;
    foot.innerHTML = `<p class="tot"><span>Total de productos</span><b>${bs(total())}</b></p><button class="btn big" data-next>Continuar</button>`;
  } else {
    const F = form, B = BRANCHES.map(b => { const s = status(b); return `<label class="opt"><input type="radio" name="branch" value="${b.id}" ${F.branch === b.id ? 'checked' : ''}><span><b>${b.name}</b><small>${s.text}</small></span></label>`; }).join('');
    body.innerHTML = `<form id="co" novalidate><div class="seg"><label><input type="radio" name="mode" value="delivery" ${F.mode === 'delivery' ? 'checked' : ''}><span>Delivery</span></label><label><input type="radio" name="mode" value="recojo" ${F.mode === 'recojo' ? 'checked' : ''}><span>Paso a recoger</span></label></div>
    <label class="f">Tu nombre<input id="co-name" name="name" autocomplete="name" value="${esc(F.name || '')}" required></label><p class="err" id="co-name-e" hidden>Escribí tu nombre para preparar el pedido.</p>
    <div data-addr ${F.mode === 'recojo' ? 'hidden' : ''}><label class="f">Dirección de entrega<input id="co-addr" name="addr" autocomplete="street-address" placeholder="Calle, número, referencia" value="${esc(F.addr || '')}"></label><p class="err" id="co-addr-e" hidden>Necesitamos la dirección para el delivery.</p></div>
    <fieldset><legend>Sucursal que te atiende</legend><div class="opts">${B}</div></fieldset>
    <fieldset><legend>Cómo preferís pagar</legend><div class="seg" id="co-pay">${pays()}</div></fieldset>
    <label class="ck"><input type="checkbox" id="co-age" name="age"><span>Tengo 18 años o más y puedo mostrar mi carnet al recibir.</span></label><p class="err" id="co-age-e" hidden>Confirmá que sos mayor de edad para continuar.</p><p class="note">El equipo confirma stock, envío y pago por chat. No se cobra nada en esta página.</p><button type="button" class="link" data-back>Volver al pedido</button></form>`;
    foot.innerHTML = `<p class="tot"><span>Total de productos</span><b>${bs(total())}</b></p><a class="btn big wa" id="co-go" target="_blank" rel="noopener">${icon('wa')}Enviar pedido por WhatsApp</a>`; sync();
  }
}
// Card is taken at the branch only.
const pays = () => { const L = form.mode === 'recojo' ? ['Tarjeta', 'QR', 'Efectivo'] : ['QR', 'Efectivo']; if (!L.includes(form.pay)) form.pay = L[0]; return L.map(x => `<label><input type="radio" name="pay" value="${x}" ${form.pay === x ? 'checked' : ''}><span>${x}</span></label>`).join('') + (form.mode === 'recojo' ? '' : '<p class="note">Con tarjeta podés pagar en la sucursal.</p>'); };
function sync(e) {
  const f = $('#co'); if (!f) return; if (e?.target.name === 'mode') { form.mode = e.target.value; $('#co-pay').innerHTML = pays(); } const d = Object.fromEntries(new FormData(f)); Object.assign(form, d); store.set('dl-form', { ...form, age: undefined }); $('[data-addr]', f).hidden = d.mode === 'recojo';
  const b = branch(d.branch), msg = [`Hola DeLicor ${b.name}, quiero hacer este pedido:`, '', ...lines().map(([p, q]) => `${q} x ${p.n}${p.v ? ' ' + p.v : ''} (${bs(p.p * q)})`), '', `Total productos: ${bs(total())}`, `Nombre: ${d.name || ''}`, d.mode === 'recojo' ? `Paso a recoger por ${b.name}` : `Delivery a: ${d.addr || ''}`, `Pago: ${d.pay}${d.mode === 'recojo' ? ' en la sucursal' : ''}`, 'Soy mayor de 18 años.'].join('\n'); $('#co-go').href = wa(b.wa, msg);
}
el.addEventListener('input', sync);
el.addEventListener('click', e => {
  const t = e.target.closest('[data-q],[data-ice],[data-next],[data-back],#co-go'); if (!t) return;
  if (t.dataset.q) { const id = t.dataset.id; cart[id] += +t.dataset.q; if (cart[id] < 1) delete cart[id]; save(); render(); }
  else if ('ice' in t.dataset) add(HIELO); else if ('next' in t.dataset) { step = 'co'; render(); body.scrollTop = 0; } else if ('back' in t.dataset) { step = 'items'; render(); }
  else { const bad = []; const chk = (id, ok) => { $('#' + id + '-e').hidden = ok; $('#' + id).setAttribute('aria-invalid', !ok); if (!ok) bad.push(id); }; chk('co-name', !!$('#co-name').value.trim()); chk('co-addr', form.mode === 'recojo' || !!$('#co-addr').value.trim()); chk('co-age', $('#co-age').checked); if (bad.length) { e.preventDefault(); $('#' + bad[0]).focus(); } }
});
