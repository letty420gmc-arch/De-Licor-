// Small helpers shared by every part of the Worker.
export const J = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
export const now = () => Math.floor(Date.now() / 1000), enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export const rnd = (n = 32) => hex(crypto.getRandomValues(new Uint8Array(n)));
export const same = (a, b) => { const x = enc.encode(a), y = enc.encode(b); return x.length === y.length && crypto.subtle.timingSafeEqual(x, y); };
export class Bad extends Error { constructor(m, s = 400) { super(m); this.s = s; } }
export const AISLES = { combos: 'Combos', whisky: 'Whisky', ron: 'Ron', gin: 'Gin', vodka: 'Vodka', singani: 'Singani', tequila: 'Tequila', vinos: 'Vinos', espumantes: 'Espumantes', cervezas: 'Cervezas', licores: 'Licores', cocteleria: 'Coctelería', bebidas: 'Bebidas y snacks', otros: 'Juegos y más', tabaco: 'Tabaco y vapeo' };

export const meta = async (db, k) => (await db.prepare('SELECT value FROM meta WHERE key=?').bind(k).first())?.value;
export const setMeta = (db, k, v) => db.prepare('INSERT INTO meta(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k, v);
export async function limit(env, kind, who, max, secs) { const t = now(); const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM hits WHERE kind=? AND who=? AND at>?').bind(kind, who, t - secs).first(); if (n >= max) throw new Bad(kind === 'login' ? 'Demasiados intentos. Esperá 15 minutos.' : 'Demasiadas consultas. Esperá unos minutos.', 429); await env.DB.batch([env.DB.prepare('INSERT INTO hits(kind,who,at) VALUES(?,?,?)').bind(kind, who, t), env.DB.prepare('DELETE FROM hits WHERE at<?').bind(t - 86400)]); }
export const str = (v, max, name) => { v = String(v ?? '').trim(); if (v.length > max) throw new Bad(`${name}: máximo ${max} caracteres`); return v; };
export const price = (v, name = 'Precio') => { const n = Math.round(Number(v) * 100) / 100; if (!Number.isFinite(n) || n < 0 || n > 200000) throw new Bad(`${name} no válido`); return n; };
export const body = async (r, max = 20000) => { if (!(r.headers.get('content-type') || '').startsWith('application/json')) throw new Bad('Formato no válido', 415); const t = await r.text(); if (t.length > max) throw new Bad('Demasiados datos', 413); try { const j = JSON.parse(t); if (j && typeof j === 'object') return j; } catch { /* below */ } throw new Bad('Formato no válido'); };
export const cookie = r => /(?:^|; )dl_s=([a-f0-9]{64})/.exec(r.headers.get('cookie') || '')?.[1];
export async function session(r, env) { const t = cookie(r); if (!t) return null; return env.DB.prepare('SELECT * FROM sessions WHERE id=? AND exp>?').bind(await sha(t), now()).first(); }
export const origin = r => { if (r.headers.get('origin') !== new URL(r.url).origin) throw new Bad('Origen no permitido', 403); };
export const ip = r => r.headers.get('cf-connecting-ip') || 'local';
