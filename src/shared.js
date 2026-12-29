// Pure helpers used by the site and by the Worker. Nothing here touches the page.
export const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’´`]/g, '');
export const bs = n => { n = Math.round(n * 100) / 100; const [a, b] = (n % 1 ? n.toFixed(2) : String(n)).split('.'); return 'Bs ' + a.replace(/\B(?=(\d{3})+$)/g, '.') + (b ? ',' + b : ''); };
export const LEY = 'EL CONSUMO EXCESIVO DE ALCOHOL ES DAÑINO PARA LA SALUD. VENTA PROHIBIDA A MENORES DE 18 AÑOS DE EDAD.';

/* ---------- time: Santa Cruz is UTC-4 all year ---------- */
export const local = (t = Date.now()) => new Date(t - 4 * 36e5);
const hm = x => { x %= 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
export const clock = secs => { const d = local(secs * 1000); return hm(d.getUTCHours() * 60 + d.getUTCMinutes()); };
export function status(b, t = Date.now()) {
  const d = local(t), day = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes(), y = b.hours[(day + 6) % 7], h = b.hours[day];
  if (y[1] > 1440 && m < y[1] - 1440) return { open: true, text: `Abierto hasta las ${hm(y[1])}` };
  if (m >= h[0] && m < h[1]) return { open: true, text: `Abierto hasta las ${hm(h[1])}` };
  return { open: false, text: m < h[0] ? `Abre hoy a las ${hm(h[0])}` : `Abre mañana a las ${hm(b.hours[(day + 1) % 7][0])}` };
}
// Hours the customer can schedule: whole hours while the branch is open, from one hour ahead, for the next 7 days.
export function slots(b, t = Date.now()) {
  const out = [], now = local(t);
  for (let k = 0; k < 7; k++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + k)), [a, z] = b.hours[d.getUTCDay()], from = k ? a : Math.max(a, now.getUTCHours() * 60 + now.getUTCMinutes() + 60), hs = [];
    for (let m = Math.ceil(from / 60) * 60; m < Math.min(z, 1440); m += 60) if (m >= a + 60 || k || from > a) hs.push(hm(m));
    if (hs.length) out.push({ day: d.toISOString().slice(0, 10), name: k === 0 ? 'Hoy' : k === 1 ? 'Mañana' : new Intl.DateTimeFormat('es-BO', { weekday: 'long', day: 'numeric', timeZone: 'UTC' }).format(d).replace(/^./, c => c.toUpperCase()), hours: hs });
  }
  return out;
}
export const nice = w => { if (!w || w === 'ahora') return 'Lo antes posible'; const [d, h] = w.split('T'); return new Intl.DateTimeFormat('es-BO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z')) + ' a las ' + h; };

/* ---------- orders ---------- */
export const STEPS = { nuevo: 'Pedido recibido', confirmado: 'Confirmado por la sucursal', preparando: 'Preparando tu pedido', camino: 'En camino', listo: 'Listo para recoger', entregado: 'Entregado', cancelado: 'Cancelado' };
export const path = mode => mode === 'recojo' ? ['nuevo', 'confirmado', 'preparando', 'listo', 'entregado'] : ['nuevo', 'confirmado', 'preparando', 'camino', 'entregado'];
export function message(o, branch, link) {
  return [`Hola DeLicor ${branch.name}, quiero hacer este pedido${o.code ? ` (N.º ${o.code})` : ''}:`, '', ...o.items.map(i => `${i.q} x ${i.n}${i.v ? ' ' + i.v : ''} (${bs(i.p * i.q)})`), '',
    `Productos: ${bs(o.sub)}`, o.mode === 'recojo' ? '' : `Envío${o.zone ? ' a ' + o.zone : ''}: ${o.fee == null ? 'a confirmar' : o.fee ? bs(o.fee) : 'gratis'}`, o.mode === 'recojo' || o.fee == null ? '' : `Total: ${bs(o.sub + o.fee)}`,
    `Nombre: ${o.name}`, `Teléfono: ${o.phone}`, o.mode === 'recojo' ? `Paso a recoger por ${branch.name}` : `Delivery a: ${o.addr}`, `Cuándo: ${nice(o.when)}`, `Pago: ${o.pay}`, `Si algo se agota: ${o.repl === 'cambiar' ? 'cambialo por algo similar' : 'escribime'}`, o.note ? `Nota: ${o.note}` : '', 'Soy mayor de 18 años.', link ? `Seguimiento: ${link}` : ''].filter((x, i, a) => x || (i && a[i - 1])).join('\n').trim();
}
