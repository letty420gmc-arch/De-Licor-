// Orders, shop settings, sales figures and anonymous counters.
import { BRANCHES } from '../src/sucursales.js';
import { STEPS, norm, slots, status } from '../src/shared.js';
import { online } from './pagos.js';
import { Bad, J, body, ip, limit, meta, now, origin, price, rnd, setMeta, str } from './base.js';

/* ---------- settings ---------- */
const LEGAL = { razon: '', nit: '', lic: '', mail: '', fb: '', tt: '' }, DEF = { legal: LEGAL, zones: [], notice: '', tobacco: true, ratings: [{ b: 'lasalle', r: 4.5, c: 1225 }, { b: 'velarde', r: 4.6, c: 541 }, { b: 'banzer', r: 4.5, c: 753 }], ratingsAt: '2026-12-29' };
const B = id => BRANCHES.find(b => b.id === id);
export async function shop(db) { const { results } = await db.prepare("SELECT key,value FROM meta WHERE key IN ('tienda','qr')").all(), m = Object.fromEntries(results.map(x => [x.key, x.value])); return { ...DEF, ...JSON.parse(m.tienda || '{}'), qr: m.qr || '' }; }
const site = (v, host) => { v = str(v, 160, 'Enlace'); if (!v) return ''; let u; try { u = new URL(/^https?:/.test(v) ? v : 'https://' + v); } catch { /* checked below */ } if (!u || !new RegExp(`(^|\\.)${host}\\.com$`).test(u.hostname)) throw new Bad(`Pegá el enlace completo de ${host}.com`); return 'https://' + u.host + u.pathname; };
function legal(b = {}) { const o = { razon: str(b.razon, 120, 'Razón social'), nit: str(b.nit, 20, 'NIT').replace(/[^\d-]/g, ''), lic: str(b.lic, 60, 'Licencia'), mail: str(b.mail, 120, 'Correo'), fb: site(b.fb, 'facebook'), tt: site(b.tt, 'tiktok') }; if (o.mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.mail)) throw new Bad('El correo no es válido'); return o; }
const int = (v, max, name) => { const n = Math.round(Number(v || 0)); if (!Number.isFinite(n) || n < 0 || n > max) throw new Bad(`${name} no válido`); return n; };
export async function saveShop(db, b) {
  const seen = new Set(), zones = (Array.isArray(b.zones) ? b.zones : []).slice(0, 60).map(z => { const n = str(z.n, 60, 'Zona'); if (!n) return null; if (seen.has(norm(n))) throw new Bad(`La zona ${n} está repetida`); seen.add(norm(n)); if (!B(z.b)) throw new Bad(`Elegí la sucursal que atiende ${n}`); const min = int(z.min, 600, 'Tiempo'), max = int(z.max, 600, 'Tiempo'); if (max < min) throw new Bad(`Revisá los minutos de ${n}`); return { n, fee: price(z.fee, 'Envío'), min, max, b: z.b }; }).filter(Boolean);
  const ratings = (Array.isArray(b.ratings) ? b.ratings : []).filter(x => B(x.b) && +x.c > 0).map(x => { const r = Math.round(Number(x.r) * 10) / 10; if (!(r >= 1 && r <= 5)) throw new Bad('La nota de Google va de 1 a 5'); return { b: x.b, r, c: int(x.c, 1e6, 'Opiniones') }; }), cur = await shop(db);
  const o = { zones, ratings, ratingsAt: JSON.stringify(ratings) === JSON.stringify(cur.ratings) ? cur.ratingsAt : new Date().toISOString().slice(0, 10), notice: str(b.notice, 140, 'Aviso'), tobacco: !!b.tobacco, legal: b.legal ? legal(b.legal) : cur.legal };
  await setMeta(db, 'tienda', JSON.stringify(o)).run(); return { ...o, qr: cur.qr };
}
export async function image(r) {
  const b = new Uint8Array(await r.arrayBuffer()), s = (i, j) => String.fromCharCode(...b.slice(i, j)), t = b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : s(0, 4) === 'RIFF' && s(8, 12) === 'WEBP' ? 'image/webp' : b[0] === 0x89 && s(1, 4) === 'PNG' ? 'image/png' : '';
  if (!t || b.length > 1500000) throw new Bad('Usá una foto JPG, PNG o WebP de menos de 1,5 MB'); return { b, t };
}

/* ---------- orders ---------- */
const code = id => id + 1000, json = (s, d) => { try { return JSON.parse(s); } catch { return d; } };
// What the tracking link shows. The link is shared on WhatsApp, so phone and address stay out.
const pub = o => ({ code: code(o.id), token: o.token, at: o.at, status: o.status, times: json(o.times, {}), mode: o.mode, branch: o.branch, zone: o.zone, fee: o.fee, sub: o.sub, total: o.sub + (o.fee || 0), when: o.whenn, eta: json(o.eta, null), pay: o.pay, paid: o.paid, open: o.pay_url && !o.paid ? 1 : 0, repl: o.repl, name: o.name.split(' ')[0], items: json(o.items, []) });
const phoneOf = v => { let d = String(v ?? '').replace(/[^\d+]/g, ''); if (/^\+?591[2-7]\d{7}$/.test(d)) d = d.slice(-8); if (/^[2-7]\d{7}$/.test(d)) return d; if (/^\+\d{8,15}$/.test(d)) return d; throw new Bad('Escribí un celular válido, por ejemplo 70012345'); };
export async function place(r, env) {
  origin(r); const db = env.DB, b = await body(r, 20000), key = String(b.key || ''); if (!/^[a-f0-9-]{16,40}$/.test(key)) throw new Bad('Pedido no válido');
  const dup = await db.prepare('SELECT * FROM orders WHERE k=?').bind(key).first(); if (dup) return J(pub(dup)); // a repeated tap or a retry never creates a second order
  if (b.age !== true) throw new Bad('Confirmá que sos mayor de edad'); const mode = b.mode === 'recojo' ? 'recojo' : 'delivery', S = await shop(db), name = str(b.name, 80, 'Nombre'), phone = phoneOf(b.phone), addr = mode === 'recojo' ? '' : str(b.addr, 240, 'Dirección'), note = str(b.note, 300, 'Nota');
  if (!name) throw new Bad('Escribí tu nombre'); if (mode === 'delivery' && !addr) throw new Bad('Escribí la dirección');
  let br = B(b.branch), zone = '', fee = mode === 'recojo' ? 0 : null, eta = ''; if (mode === 'delivery' && S.zones.length) { const z = S.zones.find(z => z.n === b.zone); if (z) { br = B(z.b); zone = z.n; fee = z.fee; if (z.max) eta = JSON.stringify([z.min, z.max]); } else if (b.zone !== 'otra') throw new Bad('Elegí tu zona'); }
  if (!br) throw new Bad('Elegí una sucursal'); const pay = String(b.pay); if (!(mode === 'recojo' || online(env) ? ['QR', 'Efectivo', 'Tarjeta'] : ['QR', 'Efectivo']).includes(pay)) throw new Bad('Elegí cómo pagar');
  const when = String(b.when || 'ahora'); if (when === 'ahora') { if (!status(br).open) throw new Bad(`${br.name} está cerrada ahora. Programá el pedido para otra hora.`, 409); } else { const [d, h] = when.split('T'); if (!slots(br).some(s => s.day === d && s.hours.includes(h))) throw new Bad('Ese horario ya no está disponible. Elegí otro.', 409); }
  const want = new Map(); for (const x of (Array.isArray(b.items) ? b.items : []).slice(0, 80)) { const id = +x?.[0], q = +x?.[1]; if (!Number.isInteger(id) || !Number.isInteger(q) || q < 1 || q > 99) throw new Bad('Pedido no válido'); want.set(id, Math.min(99, (want.get(id) || 0) + q)); }
  if (!want.size) throw new Bad('Tu pedido está vacío'); const ids = [...want.keys()], { results } = await db.prepare(`SELECT id,n,v,p,a,out,i,img FROM products WHERE off=0 AND id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all(), P = new Map(results.filter(p => !p.out && (S.tobacco || p.a !== 'tabaco')).map(p => [p.id, p])), gone = ids.filter(i => !P.has(i));
  if (gone.length) return J({ error: 'Algo de tu pedido se agotó recién. Lo sacamos de la lista, revisá y confirmá de nuevo.', gone }, 409);
  const items = ids.map(i => { const p = P.get(i); return { id: i, n: p.n, v: p.v, p: p.p, q: want.get(i), i: p.i, im: p.img || undefined }; }), sub = Math.round(items.reduce((s, x) => s + x.p * x.q, 0) * 100) / 100;
  if (Math.abs(sub - Number(b.sub)) > .009 || (fee ?? -1) !== (b.fee ?? -1)) return J({ error: 'Un precio cambió mientras armabas el pedido. Actualizamos el total, revisalo y confirmá.', prices: 1 }, 409);
  await limit(env, 'pedido', ip(r), 8, 3600); const t = now(), token = rnd(16), old = t - 365 * 86400;
  const [o] = await db.batch([db.prepare('INSERT INTO orders(token,k,at,upd,times,mode,branch,zone,fee,sub,whenn,eta,pay,repl,name,phone,addr,note,items) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING *').bind(token, key, t, t, JSON.stringify({ nuevo: t }), mode, br.id, zone, fee, sub, when, eta, pay, b.repl === 'cambiar' ? 'cambiar' : 'escribir', name, phone, addr, note, JSON.stringify(items)),
    // Personal data is erased after a year; the figures stay.
    db.prepare("UPDATE orders SET name='',phone='',addr='',note='' WHERE at<? AND phone<>''").bind(old), db.prepare('DELETE FROM stats WHERE day<?').bind(new Date(old * 1000).toISOString().slice(0, 10))]);
  return J(pub(o.results[0]), 201);
}
export async function order(env, token) { const o = await env.DB.prepare('SELECT * FROM orders WHERE token=?').bind(token).first(); if (!o) throw new Bad('No encontramos ese pedido', 404); return J(pub(o)); }
export async function cancel(r, env, token) {
  origin(r); const o = await env.DB.prepare('SELECT * FROM orders WHERE token=?').bind(token).first(); if (!o) throw new Bad('No encontramos ese pedido', 404);
  const u = await env.DB.prepare("UPDATE orders SET status='cancelado',upd=?,times=? WHERE id=? AND status='nuevo' AND paid=0").bind(now(), JSON.stringify({ ...json(o.times, {}), cancelado: now() }), o.id).run(); if (!u.meta.changes) throw new Bad('El pedido ya está en marcha. Escribinos por WhatsApp para cancelarlo.', 409); return order(env, token);
}

/* ---------- counters: no cookies, no identifiers, only a number per day ---------- */
const today = () => new Date(Date.now() - 4 * 36e5).toISOString().slice(0, 10);
export async function event(r, env) {
  origin(r); const b = await body(r, 400), q = norm(String(b.q || '')).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40), k = ['visita', 'agregar', 'pagar'].includes(b.k) ? b.k : b.k === 'sin' && q.length > 2 && !/\d{5}/.test(q) ? 'sin:' + q : ''; if (!k) throw new Bad('No válido');
  await limit(env, 'ev', ip(r), 40, 600); await env.DB.prepare('INSERT INTO stats(day,k,n) VALUES(?,?,1) ON CONFLICT(day,k) DO UPDATE SET n=n+1').bind(today(), k).run(); return new Response(null, { status: 204 });
}

/* ---------- panel ---------- */
export async function panel(r, db, path, m) {
  const u = new URL(r.url).searchParams, full = o => ({ ...pub(o), id: o.id, name: o.name, phone: o.phone, addr: o.addr, note: o.note });
  if (path === 'orders' && m === 'GET') {
    const f = u.get('f'), br = B(u.get('b'))?.id, w = ['1=1'], a = []; if (f === 'activos') w.push("status NOT IN ('entregado','cancelado')"); else if (f && STEPS[f]) { w.push('status=?'); a.push(f); } if (br) { w.push('branch=?'); a.push(br); }
    return J((await db.prepare(`SELECT * FROM orders WHERE ${w.join(' AND ')} ORDER BY id DESC LIMIT 100`).bind(...a).all()).results.map(full));
  }
  const x = /^orders\/(\d+)$/.exec(path);
  if (x && m === 'PATCH') {
    const b = await body(r), o = await db.prepare('SELECT * FROM orders WHERE id=?').bind(+x[1]).first(); if (!o) throw new Bad('Ese pedido no existe', 404); const t = json(o.times, {}); let { status: st, paid, fee, branch } = o;
    if ('status' in b) { if (!Object.hasOwn(STEPS, b.status)) throw new Bad('Estado no válido'); st = b.status; const order = Object.keys(STEPS), at = order.indexOf(st); for (const k in t) if (st !== 'cancelado' && order.indexOf(k) > at) delete t[k]; t[st] = now(); }
    if ('paid' in b) { paid = b.paid ? 1 : 0; if (paid) t.pagado = now(); else delete t.pagado; } if ('fee' in b) { if (o.mode === 'recojo') throw new Bad('Es un recojo, no lleva envío'); const f = price(b.fee, 'Envío'); if (f !== o.fee && (o.pay_url || o.paid)) throw new Bad('El cliente ya abrió el pago con el total anterior. El envío no se puede cambiar.', 409); fee = f; } if ('branch' in b) { if (!B(b.branch)) throw new Bad('Sucursal no válida'); branch = b.branch; }
    return J(full(await db.prepare('UPDATE orders SET status=?,paid=?,fee=?,branch=?,times=?,upd=? WHERE id=? RETURNING *').bind(st, paid, fee, branch, JSON.stringify(t), now(), o.id).first()));
  }
  if (path === 'sales' && m === 'GET') {
    const days = [7, 30, 90, 365].includes(+u.get('d')) ? +u.get('d') : 30, from = now() - days * 86400, day = new Date((from - 4 * 3600) * 1000).toISOString().slice(0, 10), good = "at>=? AND status<>'cancelado'";
    const [T, D, S, I, K, Q, C] = await db.batch([
      db.prepare(`SELECT COUNT(*) n,COALESCE(SUM(sub),0) sub,COALESCE(SUM(fee),0) fee FROM orders WHERE ${good}`).bind(from), db.prepare(`SELECT date(at-14400,'unixepoch') d,COUNT(*) n,SUM(sub) sub FROM orders WHERE ${good} GROUP BY d ORDER BY d`).bind(from),
      db.prepare(`SELECT branch b,COUNT(*) n,SUM(sub) sub FROM orders WHERE ${good} GROUP BY branch ORDER BY sub DESC`).bind(from), db.prepare(`SELECT json_extract(j.value,'$.n') n,json_extract(j.value,'$.v') v,SUM(json_extract(j.value,'$.q')) q,SUM(json_extract(j.value,'$.q')*json_extract(j.value,'$.p')) sub FROM orders,json_each(orders.items) j WHERE ${good} GROUP BY json_extract(j.value,'$.id') ORDER BY q DESC LIMIT 15`).bind(from),
      db.prepare("SELECT k,SUM(n) n FROM stats WHERE day>=? AND k NOT LIKE 'sin:%' GROUP BY k").bind(day), db.prepare("SELECT substr(k,5) q,SUM(n) n FROM stats WHERE day>=? AND k LIKE 'sin:%' GROUP BY k ORDER BY n DESC,k LIMIT 25").bind(day), db.prepare("SELECT COUNT(*) n FROM orders WHERE at>=? AND status='cancelado'").bind(from)]);
    return J({ days, total: T.results[0], daily: D.results, branches: S.results, top: I.results, counts: Object.fromEntries(K.results.map(x => [x.k, x.n])), missing: Q.results, cancelled: C.results[0].n });
  }
  throw new Bad('No existe', 404);
}
