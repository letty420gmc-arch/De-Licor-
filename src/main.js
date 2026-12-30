import '@fontsource-variable/anybody/standard.css';
import '@fontsource-variable/onest';
import './styles.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { $, $$, ALL, P, SMOKE, T, bs, closeLayer, esc, icon, loadCatalog, openLayer, reduced, status, store, thumb, wa } from './core.js';
import { filled, handOver, pour as pourOver, step } from './carga.js';
import { footer, legal, LEGAL } from './legal.js';
import { list, stop, track } from './pedidos.js';
import { AISLES, BOLIVIA, BRANCHES, COMBOS, HIELO, OCC, TINT, VITRINA, WORLDS, prune } from './data.js';
import { initNosotros, showNosotros } from './nosotros.js';
import { add, badge, openCart } from './cart.js';
import { initStore, show, view } from './tienda.js';
import { openLia } from './lia.js';
gsap.registerPlugin(ScrollTrigger, SplitText);
const root = document.documentElement, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
let lenis = null; if (!reduced) { lenis = window.__lenis = new Lenis({ lerp: .11, anchors: false }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const to = (y, now) => lenis ? lenis.scrollTo(y, { immediate: now, force: true, duration: 1.3 }) : (typeof y === 'number' ? scrollTo(0, y) : y.scrollIntoView());

/* ---------- hero ---------- */
const hero = $('#hero'), pourP = $('#pour path'), thumbs = $('#thumbs'); let cur = -1, gl = null, pick = {}, split = null;
hero.style.background = WORLDS[0].bg;
const makeThumbs = () => { thumbs.innerHTML = WORLDS.map((w, i) => `<button data-i="${i}" style="--c:${w.light};--d:${w.bg}" aria-label="${w.name}"><img src="/img/hero/${w.id}.webp" alt=""></button>`).join(''); };
const calc = () => { const w = WORLDS[cur], one = i => P.get(i)?.p || 0; return (one(w.id) + one(pick.mix) + pick.ice * one(HIELO) + pick.extra.reduce((s, i) => s + one(i), 0)) * pick.q; };
function builder(w) {
  pick = { mix: w.mix[0][0], ice: 1, extra: [], q: 1 }; const pr = i => i && P.get(i) ? '+' + bs(P.get(i).p) : '';
  $('#bf').innerHTML = `<h2>Armá tu combo</h2><fieldset><legend>Con qué lo mezclás</legend><div class="col">${w.mix.map(([i, n], k) => `<label><input type="radio" name="mix" value="${i}" ${k ? '' : 'checked'}><span>${n}<small>${pr(i)}</small></span></label>`).join('')}</div></fieldset><fieldset><legend>Hielo de 2 kg</legend><div class="seg">${['Sin hielo', '1 bolsa', '2 bolsas'].map((n, k) => `<label><input type="radio" name="ice" value="${k}" ${k === 1 ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset><fieldset><legend>Para sumar</legend>${w.extra.map(([i, n]) => `<label class="ck"><input type="checkbox" name="extra" value="${i}"><span>${n}</span><small>${pr(i)}</small></label>`).join('')}</fieldset><div class="bb"><div class="qty"><button type="button" data-d="-1" aria-label="Un combo menos">${icon('minus')}</button><output>1</output><button type="button" data-d="1" aria-label="Un combo más">${icon('plus')}</button></div><button class="btn" id="b-add"></button></div>`; sum();
}
function sum() { const t = bs(calc()); $('#b-add').textContent = `Agregar ${t}`; $('#open-build').textContent = `Armar combo ${t}`; }
$('#bf').addEventListener('input', e => { const f = new FormData($('#bf')); pick.mix = +f.get('mix'); pick.ice = +f.get('ice'); pick.extra = f.getAll('extra').map(Number); sum(); });
$('#bf').addEventListener('click', e => { const d = e.target.closest('[data-d]'); if (!d) return; pick.q = Math.max(1, Math.min(12, pick.q + +d.dataset.d)); $('#bf output').textContent = pick.q; sum(); });
$('#bf').addEventListener('submit', e => { e.preventDefault(); const w = WORLDS[cur]; add(w.id, pick.q, $(`#thumbs button:nth-child(${cur + 1}) img`)); if (pick.mix) add(pick.mix, pick.q); if (pick.ice) add(HIELO, pick.ice * pick.q); pick.extra.forEach(i => add(i, pick.q)); closeLayer($('#build')); setTimeout(openCart, reduced ? 0 : 800); });
const sheet = matchMedia('(max-width:1099px)'), setSheet = () => { const b = $('#build'); b.classList.remove('on'); b.hidden = b.inert = sheet.matches; }; sheet.addEventListener('change', setSheet); setSheet();
$('#open-build').addEventListener('click', () => openLayer($('#build')));

// The next colour is poured in from below, like filling a glass.
let pour = null, bg = WORLDS[0].bg;
function pourTo(c) {
  if (reduced) { hero.style.background = c; return; } if (pour) { pour.kill(); hero.style.background = pourP.getAttribute('fill'); } pourP.setAttribute('fill', c); const o = { y: 112, a: 9, t: 0 };
  const draw = () => { let d = 'M0 100'; for (let x = 0; x <= 100; x += 5) d += `L${x} ${(o.y + Math.sin(x * .07 + o.t) * o.a + Math.sin(x * .16 - o.t * 1.6) * o.a * .35).toFixed(2)}`; pourP.setAttribute('d', d + 'L100 100Z'); };
  pour = gsap.timeline({ onUpdate: draw, onComplete() { hero.style.background = c; pourP.setAttribute('d', ''); pour = null; } }).to(o, { y: -14, duration: 1.05, ease: 'power2.inOut' }, 0).to(o, { t: 7, duration: 1.05, ease: 'none' }, 0).to(o, { a: 2, duration: .5 }, .55);
}
function ghost(w, dir, first) {
  const g = $('#ghost'), old = g.firstElementChild, n = document.createElement('div'); n.innerHTML = [...w.word].map(c => `<span>${c}</span>`).join(''); n.style.setProperty('--n', w.word.length); g.append(n); if (reduced) { old?.remove(); return; }
  if (old) { gsap.killTweensOf(old.children); gsap.to(old.children, { yPercent: -60, opacity: 0, duration: .45, stagger: .02 * dir, ease: 'power3.in', onComplete: () => old.remove() }); }
  gsap.fromTo(n.children, { yPercent: 70, opacity: 0, fontStretch: '50%' }, { yPercent: 0, opacity: 1, fontStretch: '100%', duration: 1.2, stagger: { each: .045, from: dir > 0 ? 'start' : 'end' }, delay: first ? .1 : .28, ease: 'expo.out' });
}
function world(i, dir = 1) {
  i = (i + WORLDS.length) % WORLDS.length; if (i === cur) return; const w = WORLDS[i], first = cur < 0; cur = i;
  if (first) hero.style.background = w.bg; else pourTo(w.bg); gsap.to(root, { '--bg': w.bg, '--li': w.light, '--dp': w.deep, '--ink': w.ink, '--on': w.on, '--so': w.solid, duration: first ? 0 : .8, delay: first ? 0 : .15 }); $('meta[name=theme-color]').content = w.bg;
  ghost(w, dir, first); const c = $('#copy'); if (split) { gsap.killTweensOf(split.chars); split.revert(); split = null; } $('h1', c).textContent = w.name; $('.claim', c).textContent = w.claim; $('.txt', c).textContent = w.text; const p = P.get(w.id); $('.price', c).innerHTML = `Botella <b>${bs(p.p)}</b> <span>${esc(p.v)}</span>`;
  if (!reduced) { const s = split = new SplitText($('h1', c), { type: 'words,chars', charsClass: 'ch' }); gsap.fromTo(s.chars, { yPercent: 110, rotation: 6 }, { yPercent: 0, rotation: 0, duration: .8, stagger: .018, ease: 'expo.out', delay: first ? .15 : .35, onComplete() { s.revert(); if (split === s) split = null; } }); gsap.fromTo($$('.claim,.txt,.price', c), { x: 34 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: .8, stagger: .06, delay: first ? .3 : .45, ease: 'expo.out' }); }
  $$('button', thumbs).forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i); }); const t = thumbs.children[i]; thumbs.scrollTo({ left: t.offsetLeft - thumbs.clientWidth / 2 + t.offsetWidth / 2, behavior: 'smooth' }); builder(w); gl?.go(i, dir);
}
$('#prev').onclick = () => world(cur - 1, -1); $('#next').onclick = () => world(cur + 1, 1); thumbs.onclick = e => { const b = e.target.closest('button'); if (b) world(+b.dataset.i, +b.dataset.i > cur ? 1 : -1); };
addEventListener('keydown', e => { if (scrollY < innerHeight * .6 && !$('.layer.on') && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !$('#home').hidden) { if (e.key === 'ArrowRight') world(cur + 1, 1); if (e.key === 'ArrowLeft') world(cur - 1, -1); } });
let dn = null; hero.addEventListener('pointerdown', e => { if (e.target.closest('button,a,label,input,#build')) return; dn = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
addEventListener('pointermove', e => {
  const r = hero.getBoundingClientRect(); if (r.bottom > 0) { if (e.pointerType === 'mouse' || dn) { gl?.pointer((e.clientX / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1, true); hero.style.setProperty('--mx', e.clientX + 'px'); hero.style.setProperty('--my', e.clientY - r.top + 'px'); } if (dn) { hero.classList.add('drag'); gl?.drag((e.clientX - dn.x) / r.width * 1.6); } }
});
const up = e => { if (!dn) return; const dx = e.clientX - dn.x, dy = Math.abs(e.clientY - dn.y); dn = null; hero.classList.remove('drag'); gl?.release(); if (e.pointerType !== 'mouse') gl?.pointer(0, 0, false); if (Math.abs(dx) > 55 && Math.abs(dx) > dy) world(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); };
addEventListener('pointerup', up); addEventListener('pointercancel', () => { dn = null; hero.classList.remove('drag'); gl?.release(); }); hero.addEventListener('pointerleave', () => gl?.pointer(0, 0, false));

/* ---------- sections ---------- */
const img = (id, alt, x = '') => `<img src="/img/cut/${id}.webp" alt="${esc(alt)}" loading="lazy" draggable="false" ${x}>`;
function sections() {
  $('#n-p').textContent = `${ALL.length} productos en línea, delivery y cuatro sucursales que cierran a la medianoche casi todos los días.`;
  $('#v-track').innerHTML = VITRINA.map(([id, n, t]) => { const p = P.get(id); return `<article class="v"><div class="v-b"><div class="v-w">${img(id, n, 'class="dim"')}${img(id, '', 'class="lit" aria-hidden="true"')}</div><i></i></div><h3>${n}</h3><p>${t}</p><div><b>${bs(p.p)}</b><button class="btn sm" data-add="${id}">Agregar</button></div></article>`; }).join('');
  $('#c-list').innerHTML = COMBOS.map(([id, n], i) => `<button role="tab" data-c="${i}"><span>${n}</span><b>${bs(P.get(id).p)}</b></button>`).join(''); combo(0, true);
  $('#c-list').onclick = e => { const b = e.target.closest('button'); if (b) combo(+b.dataset.c); }; if (fine) $('#c-list').addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b) combo(+b.dataset.c); });
  $('#b-row').innerHTML = BOLIVIA.map(([id, s], i) => `<button data-b="${i}" style="--s:${s}" aria-label="${esc(P.get(id).n)}">${img(id, '')}</button>`).join(''); boli(3); const br = e => { const b = e.target.closest('button'); if (b) boli(+b.dataset.b); }; $('#b-row').onclick = br; if (fine) $('#b-row').addEventListener('pointerover', br); $('#b-row').addEventListener('focusin', br);
  const cnt = k => ALL.filter(p => p.a === k).length, pickI = { combos: 75374, whisky: 57785, ron: 57614, gin: 73222, vodka: 77449, singani: 57653, tequila: 59211, espumantes: 57711, vinos: 58137, licores: 59395 };
  $('#p-flow').innerHTML = Object.entries(AISLES).filter(([k]) => k !== 'tabaco').map(([k, n]) => { const m = P.has(pickI[k]) && pickI[k], f = ALL.find(p => p.a === k); if (!f) return ''; return `<a href="/tienda/${k}" style="--t:${TINT[k]}"><span class="w">${n}</span><sup>${cnt(k)}</sup><span class="pp">${m ? img(m, '') : thumb(f)}</span></a>`; }).join(' ');
  $('#h-br').innerHTML = BRANCHES.map(b => { const s = status(b); return `<li class="${s.open ? 'op' : ''}"><a href="/sucursales"><b>${b.name}</b><span class="st"><i></i>${s.text}</span></a></li>`; }).join('');
  $('#o-list').innerHTML = OCC.map(([k, n, t, id, c]) => `<a href="/eventos#reservas" data-type="${k}" style="--t:${c}"><h3>${n}</h3><p>${t}</p>${img(id, '')}</a>`).join('');
  $('#s-list').innerHTML = BRANCHES.map(b => { const s = status(b); return `<article class="${s.open ? 'op' : ''}"><h3>${b.name}</h3><p class="st"><i></i>${s.text}</p><p>${b.addr}</p><div><a class="btn sm" target="_blank" rel="noopener" href="${wa(b.wa, `Hola DeLicor ${b.name}, vengo de la web y quiero hacer un pedido.`)}">${icon('wa')}${b.wa.slice(3, 6)} ${b.wa.slice(6)}</a><a class="link" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${b.map}">Cómo llegar</a></div></article>`; }).join('');
}
let cc = -1; function combo(i, first) {
  if (i === cc) return; cc = i; const [id, n] = COMBOS[i], p = P.get(id); $$('#c-list button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.classList.toggle('on', k === i); });
  const s = $('#c-stage'); s.innerHTML = `<img src="/img/combos/${id}.webp" alt="${esc(p.n)}" ${first ? 'loading="lazy"' : ''}><div><h3>${n}</h3><p>${esc(p.n)}</p><button class="btn big" data-add="${id}" data-from="#c-stage img">Agregar ${bs(p.p)}</button></div>`;
  if (!first && !reduced) gsap.fromTo($('img', s), { scale: .82, rotation: -5, y: 40 }, { scale: 1, rotation: 0, y: 0, duration: .7, ease: 'back.out(1.7)' });
}
let bc = -1; function boli(i) { if (i === bc) return; bc = i; const [id, , k, t] = BOLIVIA[i], p = P.get(id); $$('#b-row button').forEach((b, x) => { b.classList.toggle('on', x === i); }); $('#b-info').innerHTML = `<h3>${esc(p.n)}</h3><p>${t}</p><div><b>${bs(p.p)}</b><button class="btn sm" data-add="${id}" data-from="#b-row .on img">Agregar</button></div>`; if (!reduced) gsap.fromTo('#b-info h3', { fontStretch: '60%' }, { fontStretch: '100%', duration: .6, ease: 'expo.out' }); }

/* ---------- light in the cabinet ---------- */
function cabinet() {
  const pin = $('.v-pin'), L = { x: innerWidth * .5, y: innerHeight * .42, tx: innerWidth * .5, ty: innerHeight * .42 }; let on = false, own = false;
  pin.addEventListener('pointermove', e => { const r = pin.getBoundingClientRect(); L.tx = e.clientX; L.ty = e.clientY - r.top; own = e.pointerType === 'mouse'; }); pin.addEventListener('pointerleave', () => own = false);
  new IntersectionObserver(x => on = x.at(-1).isIntersecting).observe($('#vitrina')); const vs = $$('.v'), t0 = performance.now();
  gsap.ticker.add(() => { if (!on || $('#home').hidden) return; const r = pin.getBoundingClientRect(); if (!own) { const t = (performance.now() - t0) / 1000; L.tx = r.width * (.5 + (reduced ? 0 : Math.sin(t * .55) * .3)); L.ty = r.height * .42; } L.x += (L.tx - L.x) * .12; L.y += (L.ty - L.y) * .12; pin.style.setProperty('--lx', L.x + 'px'); pin.style.setProperty('--ly', L.y + 'px');
    for (const v of vs) { const w = v.firstElementChild.firstElementChild, b = w.getBoundingClientRect(); if (b.right < -200 || b.left > r.width + 200) continue; const dx = L.x - b.left - b.width / 2, near = Math.max(0, 1 - Math.abs(dx) / 620); v.style.setProperty('--x', L.x - b.left + 'px'); v.style.setProperty('--y', L.y - (b.top - r.top) + 'px'); v.style.setProperty('--sx', gsap.utils.clamp(-60, 60, -dx * .16) + 'deg'); v.style.setProperty('--nr', near.toFixed(3)); } });
}

/* ---------- scroll choreography ---------- */
function motion() {
  ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onUpdate: s => gl?.scroll(s.progress) });
  if (reduced) { root.classList.add('calm'); return; }
  const t = new SplitText('#n-t', { type: 'words' });
  gsap.timeline({ scrollTrigger: { trigger: '#noche', start: 'top top', end: 'bottom bottom', scrub: .6 } }).fromTo('.n-off,.n-on', { scale: 1.18 }, { scale: 1, duration: 1, ease: 'none' }, 0)
    .fromTo('.n-on', { opacity: 0 }, { keyframes: { opacity: [0, .9, .1, 0, 1, .35, 1, 1] }, duration: .34, ease: 'none' }, .06).fromTo(t.words, { opacity: .16 }, { opacity: 1, stagger: .035, duration: .1, ease: 'none' }, .3).fromTo('#n-p', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .16 }, .76);
  const mm = gsap.matchMedia(); mm.add('(min-width:900px)', () => { const tr = $('#v-track'), d = () => tr.scrollWidth - innerWidth; gsap.to(tr, { x: () => -d(), ease: 'none', scrollTrigger: { trigger: '#vitrina', start: 'top top', end: () => '+=' + d(), pin: '.v-pin', scrub: .5, invalidateOnRefresh: true } }); });
  $$('#combos>h2,#pasillos>h2,.h-ev h2,.b-head>h2,.o-h h2').forEach(h => gsap.fromTo(h, { fontStretch: '50%' }, { fontStretch: '100%', ease: 'none', scrollTrigger: { trigger: h, start: 'top 100%', end: 'top 45%', scrub: .4 } }));
  gsap.fromTo('#b-row button', { yPercent: i => 45 + (i % 3) * 22 }, { yPercent: 0, stagger: .05, ease: 'power2.out', scrollTrigger: { trigger: '#bolivia', start: 'top 75%', end: 'top 5%', scrub: .5 } });
  gsap.fromTo('.h-nos img', { scale: 1.22 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.h-nos', start: 'top bottom', end: 'bottom top', scrub: .4 } });
  gsap.fromTo('footer>img', { yPercent: 45, scale: .8 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: .4 } });
}

/* ---------- pages ---------- */
const VIEWS = { home: '#home', tienda: '#store', producto: '#store', nosotros: '#nosotros', eventos: '#eventos', sucursales: '#sucursales', pedidos: '#pedidos', pedido: '#pedido', ...Object.fromEntries(Object.keys(LEGAL).map(k => [k, '#legal'])), nada: '#nada' }; let route = null, homeY = 0, pushed = false, wiping = null;
const TITLES = { home: 'De Licor Santa Cruz, supermercado de bebidas', nosotros: 'Nuestra historia', eventos: 'Bebidas para eventos', sucursales: 'Sucursales y horarios', pedidos: 'Mis pedidos', pedido: 'Tu pedido', ...LEGAL, nada: 'No encontramos esa página' };
function parse() { const [a = '', b = ''] = location.pathname.split('/').filter(Boolean); const v = a ? (a in VIEWS && a !== 'home' && a !== 'nada' ? a : 'nada') : 'home'; return { v: v === 'tienda' && b && !(b in AISLES) || v === 'producto' && !P.has(parseInt(b)) || v === 'tienda' && b === 'tabaco' && !(T.tobacco && SMOKE.length) || v === 'pedido' && !/^[a-f0-9]{32}$/.test(b) || b && !['tienda', 'producto', 'pedido'].includes(v) ? 'nada' : v, b }; }
export function go(url, y) { const same = new URL(url, location.href).pathname === location.pathname; if (new URL(url, location.href).href !== location.href) history.pushState(null, '', url); nav(false, same, y); }
function enter(v, b, first) {
  if (v !== 'pedido') stop(); if (v === 'pedidos') list(); if (v === 'pedido') track(b); if (v in LEGAL) legal(v);
  if (v === 'producto') { const p = P.get(parseInt(b)); if (first || route !== '#store') show(p.a); document.title = `${p.n} | De Licor Santa Cruz`; view(p.id, $(`#grid [data-id="${p.id}"] .card-im`), () => { if (parse().v !== 'producto') return; if (pushed) { pushed = false; history.back(); } else { history.replaceState(null, '', '/tienda/' + p.a); nav(); } }); return; }
  closeLayer($('#pv')); if (v === 'tienda') { show(b); document.title = `${b ? AISLES[b] : 'Tienda'} | De Licor Santa Cruz`; } else document.title = v === 'home' ? TITLES.home : `${TITLES[v]} | De Licor Santa Cruz`; if (v === 'nosotros') showNosotros();
}
function nav(first, same) {
  const { v, b } = parse(), sel = VIEWS[v], was = route, hash = location.hash.slice(1), spot = () => hash && document.getElementById(hash); $$('#top nav a,#menu a').forEach(a => a.pathname !== '/' && (location.pathname + '/').startsWith(a.pathname + '/') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (sel === was) { enter(v, b); if (v in LEGAL && !spot()) { to(0, true); $('#legal h1').tabIndex = -1; if (!first) $('#legal h1').focus({ preventScroll: true }); } else if (v === 'home' || same && v !== 'tienda' && v !== 'producto') to(spot() || 0); else if (v === 'tienda' && !same) to(0, true); return; }
  if (was === '#home') homeY = scrollY;
  const swap = () => { for (const s of new Set(Object.values(VIEWS))) $(s).hidden = s !== sel; root.classList.toggle('inner', sel !== '#home'); root.classList.toggle('in-store', sel === '#store'); if (gl) gl.active = sel === '#home'; $('#build').inert = sheet.matches || sel !== '#home'; enter(v, b, true); route = sel; lenis?.resize(); ScrollTrigger.refresh(); to(spot() || (sel === '#home' && back ? homeY : 0), true); back = false; if (!first) { const h = $(sel + ' h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } };
  if (first || reduced) { swap(); return; } wiping?.progress(1);
  wiping = gsap.timeline({ onComplete: () => wiping = null }).set('#wipe', { display: 'block', yPercent: 100, borderRadius: '50% 50% 0 0 / 18vh 18vh 0 0' }).to('#wipe', { yPercent: 0, borderRadius: '0% 0% 0 0 / 0vh 0vh 0 0', duration: .45, ease: 'power3.in' }).add(swap).to('#wipe', { yPercent: -100, duration: .55, ease: 'power3.out' }, '+=.05').set('#wipe', { display: 'none' });
}
addEventListener('go', e => go(e.detail)); let back = false; history.scrollRestoration = 'manual'; addEventListener('popstate', () => { back = true; pushed = false; nav(); });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="/"]'); if (a && !a.target && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.button && !a.hasAttribute('download') && !/^\/(admin|foto|img)/.test(a.pathname)) { e.preventDefault(); $$('.layer.on').forEach(l => { if (l.id !== 'age' && !(l.id === 'pv' && a.pathname.startsWith('/producto/'))) closeLayer(l); }); if (a.dataset.type) $(`#r-type input[value="${a.dataset.type}"]`)?.click(); if (a.pathname.startsWith('/producto/')) { if (location.pathname.startsWith('/producto/')) { history.replaceState(null, '', a.pathname); nav(); return; } pushed = true; } go(a.getAttribute('href')); return; }
  const ad = e.target.closest('[data-add]'); if (ad) { const c = ad.closest('.card,.v,li'); add(+ad.dataset.add, 1, ad.dataset.from ? $(ad.dataset.from) : c?.querySelector('.lit,.sp,.ph')); ad.classList.add('ok'); setTimeout(() => ad.classList.remove('ok'), 900); }
});
$('.skip').onclick = e => { e.preventDefault(); const h = $(route + ' h1'); h.tabIndex = -1; h.focus(); };
$('#cart-btn').onclick = openCart; $('#menu-btn').onclick = () => openLayer($('#menu')); $('#lia-btn').onclick = () => openLia();
$('#find').onclick = () => { const s = route === '#store'; if (!s) go('/tienda'); setTimeout(() => $('#store-q').focus(), s ? 0 : 750); };
const hd = $('#top'); let ly = 0; addEventListener('scroll', () => { const y = scrollY; hd.classList.toggle('up', y > ly && y > 300); hd.classList.toggle('solid', y > innerHeight * .8); root.classList.toggle('past', y > innerHeight * .35); ly = y; }, { passive: true });

const texts = () => {
  $('#ft-br').innerHTML = BRANCHES.map(b => { const s = status(b); return `<li class="${s.open ? 'op' : ''}"><b>${b.name}</b><span class="st"><i></i>${s.text}</span><a target="_blank" rel="noopener" href="${wa(b.wa, `Hola DeLicor ${b.name}, vengo de la web.`)}">${b.wa.slice(3, 6)} ${b.wa.slice(6)}</a></li>`; }).join('');
  $('#aviso').textContent = T.notice; $('#aviso').hidden = !T.notice; if (T.zones.length) $('#faq-env').textContent = `Sí. ${T.zones.map(z => `${z.n} ${z.fee ? bs(z.fee) : 'gratis'}`).join(', ')}. Si tu zona no está, la sucursal te confirma el costo.`; if (T.card) $('#faq-pay').textContent = 'En línea con QR o tarjeta, en la página segura de Libélula, o en efectivo al recibir.'; footer();
};
async function stage() {
  if (!WORLDS.length || gl) return; try { const { createHero } = await import('./scene.js'); gl = createHero($('#gl'), WORLDS, { lite: !fine || innerWidth < 900, reduced }); window.__gl = gl; } catch (e) { console.warn('3D no disponible', e); hero.classList.add('no3d'); hero.insertAdjacentHTML('beforeend', `<img class="flat" alt="">`); const f = () => $('.flat').src = `/img/hero/${WORLDS[Math.max(cur, 0)].id}.webp`; f(); new MutationObserver(f).observe($('#copy h1'), { childList: true }); }
}
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
(async () => {
  try { await loadCatalog(); } catch { step(1); await within(filled(), 3000); document.body.insertAdjacentHTML('beforeend', `<div class="layer full on" id="fallo"><div><h2>No pudimos cargar los precios</h2><p>Revisá tu conexión, o hacé tu pedido directo por WhatsApp.</p><p><button class="btn big" id="retry">Probar de nuevo</button> <a class="btn big wa" href="https://wa.me/59176688887">WhatsApp 766 88887</a></p></div></div>`); $('#retry').onclick = () => location.reload(); $('#carga')?.remove(); return; }
  step(.5); prune(P); hero.hidden = !WORLDS.length; badge(); initStore(); initNosotros(); if (WORLDS.length) { makeThumbs(); new Image().src = `/img/hero/${WORLDS[0].id}.webp`; } sections(); texts(); cabinet(); await import('./reservas.js'); step(.65); try { await within(document.fonts.ready, 1500); } catch { /* fonts are optional */ }
  step(.8); motion(); nav(true); const start = () => { if (WORLDS.length) world(0); if (gl) gl.active = route === '#home'; }, home = route === '#home';
  if (home) await within(stage(), 3500); await within(filled(), 4000);
  const skin = home && WORLDS.length ? WORLDS[0].bg : '#ffe92e', finish = () => { if (!home) setTimeout(() => stage().then(() => { gl?.go(Math.max(cur, 0), 1); if (gl) gl.active = route === '#home'; }), 400); };
  if (!store.get('dl-18', false)) {
    openLayer($('#age')); handOver(); root.classList.add('ready');
    $('#age-y').onclick = () => { store.set('dl-18', true); $('#age-y').disabled = true; pourOver(skin, () => { const a = $('#age'); a.style.transition = 'none'; closeLayer(a); a.hidden = true; start(); }, home).then(finish); };
    $('#age-n').onclick = () => { $('#age-t').textContent = 'Te esperamos a los 18'; $('#age-m').textContent = 'Mientras tanto, esta tienda es solo para mayores de edad.'; $('#age>div').remove(); };
  } else { await pourOver(skin, start, home); root.classList.add('ready'); finish(); }
  gl?.go(Math.max(cur, 0), 1);
})();
