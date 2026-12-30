// A pretend payment company for local tests only: registers a debt, shows a "pay" page and calls the shop back.   node tools/pago-prueba.mjs
import http from 'node:http';
const D = new Map(); http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://localhost:4180'); if (u.pathname === '/rest/deuda/registrar') { let b = ''; for await (const c of q) b += c; b = JSON.parse(b); const id = 'T' + (D.size + 1); D.set(id, b); r.setHeader('content-type', 'application/json'); r.end(JSON.stringify({ error: 0, mensaje: 'ok', id_transaccion: id, url_pasarela_pagos: `http://localhost:4180/pagar?id=${id}` })); return; }
  const d = D.get(u.searchParams.get('id')); if (!d) { r.statusCode = 404; r.end(); return; }
  if (u.pathname === '/listo') { await fetch(`${d.callback_url}?transaction_id=${u.searchParams.get('id')}`); r.statusCode = 302; r.setHeader('location', d.url_retorno); r.end(); return; }
  r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(`<h1>Pago de prueba</h1><p id="t">${d.lineas_detalle_deuda.reduce((s, l) => s + l.cantidad * l.costo_unitario, 0)}</p><a id="ok" href="/listo?id=${u.searchParams.get('id')}">Pagar</a>`);
}).listen(4180);
