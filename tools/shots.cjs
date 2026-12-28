// node tools/shots.cjs <outdir> [names...]  fixed camera presets for every review round
const { chromium, devices } = require('playwright'); const fs = require('fs');
const out = process.argv[2], want = process.argv.slice(3), URL = process.env.URL || 'http://localhost:4173/'; fs.mkdirSync(out, { recursive: true });
const D = { viewport: { width: 1440, height: 900 } }, M = { ...devices['iPhone 15'], deviceScaleFactor: 2 }, T = { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true };
const w = i => async p => { if (i) { await p.evaluate(i => document.querySelector(`#thumbs button:nth-child(${i + 1})`).click(), i); } await p.waitForTimeout(5500); };
const at = (id, off = 0) => async p => { await p.evaluate(([id, off]) => { const e = document.getElementById(id); const y = e.getBoundingClientRect().top + scrollY + off * innerHeight; window.__lenis ? __lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); }, [id, off]); await p.waitForTimeout(2600); };
const S = { noche: at('noche', 1.45), vitrina: at('vitrina', .4), combos: at('combos'), bolivia: at('bolivia'), pasillos: at('pasillos'), reservas: at('reservas'), sucursales: at('sucursales'), footer: async p => { await p.evaluate(() => __lenis.scrollTo(1e6, { immediate: true, force: true })); await p.waitForTimeout(1500); },
  store: async p => { await p.evaluate(() => location.hash = 'tienda-whisky'); await p.waitForTimeout(2600); }, pv: async p => { await p.evaluate(() => location.hash = 'tienda-ron'); await p.waitForTimeout(2200); await p.click('.card-im >> nth=1'); await p.waitForTimeout(1300); },
  cart: async p => { await p.evaluate(() => document.querySelector('#bf').requestSubmit()); await p.waitForTimeout(3000); }, co: async p => { await S.cart(p); await p.click('[data-next]'); await p.waitForTimeout(600); }, lia: async p => { await p.click('#lia-btn'); await p.waitForTimeout(700); await p.fill('#lia-q', 'un whisky para regalar hasta Bs 700'); await p.keyboard.press('Enter'); await p.waitForTimeout(2200); }, build: async p => { await p.click('#open-build'); await p.waitForTimeout(1500); }, age: null };
for (let i = 0; i < 6; i++) S['w' + i] = w(i);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const jobs = want.map(x => async () => {
    const [n, d = 'd'] = x.split('@'), c = await b.newContext({ ...{ d: D, m: M, t: T }[d], locale: 'es-BO' }), p = await c.newPage(); p.on('pageerror', e => console.log(x, 'ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(x, 'console', m.text().slice(0, 300)));
    if (n !== 'age') await p.addInitScript(() => localStorage.setItem('dl-18', 'true')); await p.goto(URL); await p.waitForSelector('html.ready'); await p.waitForTimeout(1800); if (S[n]) await S[n](p); 
    const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 1) console.log(x, 'overflow', o); await p.screenshot({ path: `${out}/${n}-${d}.jpg`, quality: 86, type: 'jpeg', timeout: 60000 }); await c.close();
  });
  const run = async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { console.log('FAIL', e.message.slice(0, 300)); } } }; await Promise.all([run(), run(), run()]); await b.close();
})();
