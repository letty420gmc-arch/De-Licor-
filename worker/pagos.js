// Online payments through Libélula (QR and cards). The customer pays on Libélula's page: card numbers never touch this site.
// It turns on by itself when the secret LIBELULA_APPKEY exists; without it the shop keeps QR by hand and cash.
import { Bad, J, body, ip, limit, now, origin, rnd, same, sha } from './base.js';
export const online = env => !!env.LIBELULA_APPKEY;
// Only Libélula receives this address, so a call to it proves the payment. It is never sent to the customer.
const seal = (env, o) => sha(`pago:${env.LIBELULA_APPKEY}:${o.id}:${o.token}`);
const get = (env, token) => env.DB.prepare('SELECT * FROM orders WHERE token=?').bind(token).first();
export async function pay(r, env, token) {
  origin(r); if (!online(env)) throw new Bad('El pago en línea no está activo', 404); await limit(env, 'pago', ip(r), 12, 600);
  const o = await get(env, token), email = String((await body(r, 1000)).email || '').trim(); if (!o) throw new Bad('No encontramos ese pedido', 404);
  if (o.paid) throw new Bad('Este pedido ya está pagado', 409); if (['cancelado', 'entregado'].includes(o.status) || !['QR', 'Tarjeta'].includes(o.pay)) throw new Bad('Este pedido no se paga en línea', 409); if (o.fee == null) throw new Bad('Primero la sucursal confirma el costo de envío', 409);
  if (o.pay_url) return J({ url: o.pay_url }); if (!/^[^\s@]{1,64}@[^\s@]{1,120}\.[^\s@]{2,}$/.test(email)) throw new Bad('Escribí un correo válido para tu comprobante');
  const u = new URL(r.url).origin, line = (concepto, cantidad, costo_unitario) => ({ concepto, cantidad, costo_unitario, descuento_unitario: 0 }), L = JSON.parse(o.items).map(i => line(`${i.n} ${i.v || ''}`.trim(), i.q, i.p)); if (o.fee) L.push(line('Envío', 1, o.fee));
  let j; try { const x = await fetch(`${env.LIBELULA_URL || 'https://api.todotix.com'}/rest/deuda/registrar`, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ appkey: env.LIBELULA_APPKEY, email_cliente: email, identificador: `${o.id + 1000}-${rnd(4)}`, descripcion: `Pedido ${o.id + 1000} de De Licor`, callback_url: `${u}/api/pago/${o.token}/${await seal(env, o)}`, url_retorno: `${u}/pedido/${o.token}`, moneda: 'BOB', lineas_detalle_deuda: L }) }); j = await x.json(); } catch (e) { console.error('pago', e.message); }
  let url; try { url = new URL(j.url_pasarela_pagos); } catch { /* handled below */ } if (!url || +j.error || !(env.LIBELULA_URL || url.protocol === 'https:' && /(^|\.)(libelula\.bo|todotix\.com)$/.test(url.hostname))) { console.error('pago: respuesta no válida', j?.mensaje); throw new Bad('El pago en línea no responde. Probá de nuevo o escribile a la sucursal.', 502); }
  await env.DB.prepare('UPDATE orders SET pay_url=?,pay_tx=? WHERE id=?').bind(url.href, String(j.id_transaccion || '').slice(0, 80), o.id).run(); return J({ url: url.href });
}
export async function paid(env, token, k) {
  const o = online(env) && await get(env, token); if (!o || !same(k, await seal(env, o))) throw new Bad('No existe', 404);
  if (!o.paid) await env.DB.prepare('UPDATE orders SET paid=1,upd=?,times=? WHERE id=? AND paid=0').bind(now(), JSON.stringify({ ...JSON.parse(o.times), pagado: now() }), o.id).run(); return J({ ok: 1 });
}
