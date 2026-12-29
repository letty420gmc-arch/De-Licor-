// Share pictures: every product standing on the shelf, 600 x 600, written to public/img/og (not in git) before the site is built. Existing ones are kept.
import fs from 'node:fs';
import sharp from 'sharp';
const L = [...new Set(JSON.parse(fs.readFileSync('public/data/catalogo.json')).filter(p => p.i >= 0 && p.a !== 'tabaco').map(p => p.i))].filter(i => fs.existsSync(`public/img/b/${i}.webp`) && !fs.existsSync(`public/img/og/${i}.jpg`)), out = 'public/img/og/';
fs.mkdirSync(out, { recursive: true }); const rail = await sharp({ create: { width: 600, height: 84, channels: 3, background: '#d2142a' } }).png().toBuffer();
const one = async i => { const b = await sharp(`public/img/b/${i}.webp`).resize({ width: 500, height: 470, fit: 'inside' }).toBuffer({ resolveWithObject: true }); await sharp({ create: { width: 600, height: 600, channels: 3, background: '#e6ebfa' } }).composite([{ input: rail, left: 0, top: 516 }, { input: b.data, left: Math.round((600 - b.info.width) / 2), top: 516 - b.info.height }]).jpeg({ quality: 78, mozjpeg: false }).toFile(`${out}${i}.jpg`); };
let k = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (k < L.length) await one(L[k++]); })); console.log(`${L.length} new share pictures`);
