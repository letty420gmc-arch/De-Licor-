// Product images and layout on every device size: node tools/test-devices.cjs   (URL=https://... to check the live site, SHOTS=<dir> to keep screenshots)
const { chromium, devices } = require('playwright'), fs = require('fs'); const URL = process.env.URL || 'http://localhost:4173/', out = process.env.SHOTS; if (out) fs.mkdirSync(out, { recursive: true });
let bad = 0; const ok = (n, c, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
const D = { 'Galaxy S9+': devices['Galaxy S9+'], 'iPhone SE': devices['iPhone SE'], 'iPhone 15': devices['iPhone 15'], 'iPhone 15 landscape': devices['iPhone 15 landscape'], 'Pixel 7': devices['Pixel 7'], 'iPad Mini': devices['iPad Mini'], 'iPad Pro 11 landscape': devices['iPad Pro 11 landscape'], 'small laptop': { viewport: { width: 1280, height: 720 } }, desktop: { viewport: { width: 1920, height: 1080 } } };
const R = ['', 'tienda', 'tienda/combos', 'tienda/gin', 'tienda?q=johnnie', 'producto/75392', 'armar', 'nosotros', 'eventos', 'sucursales'];
// runs in the page: every visible product image must load, have a see-through corner, and not be blended into its background
const look = async () => {
  const E = [...document.querySelectorAll('.bt,#c-stage img,.v-w img,.pp img,#thumbs img,#w-stage img')].filter(e => e.getClientRects().length), r = { n: E.length, blend: 0, broken: [], solid: [], over: document.documentElement.scrollWidth - innerWidth }, seen = {};
  for (const e of E) {
    if (getComputedStyle(e).mixBlendMode !== 'normal') r.blend++; const u = e.src || /url\("?([^")]+)/.exec(e.style.backgroundImage)?.[1]; if (seen[u]) continue; seen[u] = 1;
    const i = new Image(); i.src = u; try { await i.decode(); } catch { r.broken.push(u); continue; }
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const a = x.getImageData(0, 0, i.width, i.height).data; let clear = 0; for (let k = 3; k < a.length; k += 4) clear += a[k] < 10; if (clear / (a.length / 4) < .004) r.solid.push(u);
  } return r;
};
(async () => {
  const b = await chromium.launch({ args: ['--disable-gpu', '--disable-3d-apis'] }), jobs = Object.entries(D).map(([n, d]) => async () => {
    const { defaultBrowserType, ...o } = d, c = await b.newContext(o), errs = [], res = [], p = await c.newPage(); await p.addInitScript(() => localStorage.setItem('dl-18', 'true')); p.on('pageerror', e => errs.push(e.message)); p.on('response', r => r.status() >= 400 && !r.url().includes('/api/ev') && errs.push(r.status() + ' ' + r.url()));
    for (const r of R) { await p.goto(URL + r); await p.waitForSelector('html.ready', { state: 'attached' }); await p.waitForTimeout(900); const x = await p.evaluate(look); if (x.blend || x.broken.length || x.solid.length || x.over > 1 || (r.startsWith('tienda') && !x.n)) res.push([r, x]); if (out) await p.screenshot({ path: `${out}/${n.replace(/\W+/g, '-')}_${r.replace(/\W/g, '-') || 'home'}.jpg`, type: 'jpeg', quality: 80 }); }
    await p.goto(URL + 'tienda/combos'); await p.waitForSelector('.it'); await p.waitForTimeout(600); await p.locator('#grid button.tag').first().click(); await p.waitForTimeout(1300); await p.click('#cart-btn:visible,#bar:visible'); await p.waitForSelector('#cart.on'); await p.waitForTimeout(500); const cart = await p.evaluate(look); ok(`${n}: buys from the store`, (await p.textContent('#cart .sum')).includes('Bs') && !cart.blend); if (out) await p.screenshot({ path: `${out}/${n.replace(/\W+/g, '-')}_cart.jpg`, type: 'jpeg', quality: 80 });
    ok(`${n}: true colours, images load, nothing overflows on ${R.length} pages`, !res.length, res); ok(`${n}: no errors`, !errs.length, errs.slice(0, 5)); await c.close();
  });
  const run = async () => { while (jobs.length) try { await jobs.shift()(); } catch (e) { ok('device run', false, e.message.slice(0, 400)); } }; await Promise.all([run(), run(), run()]);
  await b.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})();
