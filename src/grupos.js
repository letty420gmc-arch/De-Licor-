// Turns the flat catalogue into products with sizes, and reads brand, volume and origin from what is already there.
import { norm } from './shared.js';
const NAMES = "Johnnie Walker|Jack Daniels|Old Parr|Buchanans|Chivas|Glenfiddich|Macallan|Ballantines|The Famous Grouse|Grants|Sandy Mac|Drambuie|Abuelo|Flor de Caña|Bacardi|Havana Club|Zacapa|Capitan Cortez|Antillano|Kraken|Malibu|Diplomatico|Carta Vieja|37 Lenguas|Tanqueray|Beefeater|Bombay|Hendricks|Puerto de Indias|Dharma|La Republica|Ganesha|Aconcagua|Brighton|Doolin|George Foster|Bulldog|Chairu|James Cook|Absolut|Smirnoff|Skyy|Barkov|Taiga|Stolichnaya|Grey Goose|1825|Casa Real|Rujero|Los Parrales|Tres Estrellas|Cañon Escondido|La Viuda|Insignia|Hilo Rojo|Barba Negra|Don Julio|Don Ramon|Jose Cuervo|Jarana|Corralejo|Patron|Mayorazgo|Buen Amigo|Maxica|Olmeca|Campos de Solana|Aranjuez|Kohlberg|1750|Catena|Angelica Zapata|Luigi Bosca|La Linda|Norton|Rutini|Trumpeter|Saint Felicien|El Enemigo|El Gran Enemigo|Abra del Toro|Los Primos|Escorihuela Gascon|Alamos|Altosama|Moet & Chandon|Dom Perignon|Chandon|Freixenet|Codorniu|Mateus|Mercier|Cereser|Cinzano|Paceña|Paceñita|Huari|Potosina|Burguesa|Paulaner|Madera|Matraca|Prost|Brauer|Corona|Budweiser|Heineken|Bendita|Conti|Stella Artois|Sir Pieper|Four Loko|Ice 51|Cachaca 51|Contini|Santa Lokura|Flow|Mambo|Colossus|Senss|Miks|Celosa|Rebel Ready|Cuba Libre|Branca|Tres Plumas|Amarula|Berentzen|Licor 43|Jagermeister|Tabernero|Baileys|Campari|Aperol|Gancia|Martini|Cointreau|Coca Cola|Fanta|Sprite|Pepsi|Aquarius|Mendocina|Sante|Ciclon|Monster|Gatorade|Powerade|Activade|Aqualite|Red Bull|Pringles|Takis|Manjar de Oro|Del Valle|Simba|Pura Vida|Coca Torci".split('|').map(n => [n, new RegExp('(^|[^a-z0-9])' + norm(n).replace(/[&.]/g, '\\$&') + '([^a-z0-9]|$)')]);
const memo = new Map();
export function brand(p) { if (p.a === 'combos') return ''; if (!memo.has(p.n)) { const k = norm(p.n); memo.set(p.n, NAMES.find(([, r]) => r.test(k))?.[0] || ''); } return memo.get(p.n); }
export function ml(p) { const m = /^([\d.,]+)\s*(ml|l)$/i.exec(p.v || ''); return m ? Math.round(parseFloat(m[1].replace(',', '.')) * (m[2].toLowerCase() === 'l' ? 1000 : 1)) : 0; }
export const SIZES = [['mini', 'Hasta 375 ml', m => m <= 375], ['media', '400 a 699 ml', m => m > 375 && m < 700], ['botella', '700 a 900 ml', m => m >= 700 && m <= 900], ['litro', '1 litro', m => m > 900 && m <= 1100], ['grande', 'Más de 1 litro', m => m > 1100]];
const BOX = / *\(?\b(sin|con|s\/|c\/) ?caja\b\)?/i, CODE = / \((N|A|Vr|Bol)\)$/;
export const base = p => norm(p.n.replace(BOX, '').replace(CODE, '')).replace(/\s+/g, ' ').trim();
export const label = p => [p.v || 'Única', BOX.test(p.n) && /\bcon|c\//i.test(BOX.exec(p.n)[0]) ? 'con caja' : ''].filter(Boolean).join(', ');
// A group shows first the size nearest to a standard bottle that is in stock.
// `keep` leaves in front the size the search put first (for price searches).
export function group(L, keep) {
  const M = new Map(), out = [];
  for (const p of L) {
    if (p.a === 'combos') { out.push({ p, L: [p] }); continue; }
    let k = p.a + '|' + base(p), g = M.get(k); while (g && g.L.some(x => label(x) === label(p))) g = M.get(k += '+');
    if (g) g.L.push(p); else { g = { p, L: [p] }; M.set(k, g); out.push(g); }
  }
  for (const g of out) if (g.L.length > 1) { g.L.sort((a, b) => ml(a) - ml(b) || a.p - b.p); if (keep) continue; const far = x => (x.x ? 1e6 : 0) + Math.abs(ml(x) - (/cervezas/.test(x.a) ? 350 : /bebidas|cocteleria/.test(x.a) ? 500 : 750)); g.p = [...g.L].sort((a, b) => far(a) - far(b))[0]; }
  return out;
}
export const title = g => g.L.length > 1 ? g.p.n.replace(BOX, '').replace(CODE, '') : g.p.n;
