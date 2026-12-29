import './paginas.css';
import { $, $$, P, bs, branch, icon, status, store, wa } from './core.js';
import { BRANCHES, OCC } from './data.js';
import { gsap } from 'gsap';
const T = { asado: ['Asado', .35, .5, .15], boda: ['Boda', .35, .25, .4], quince: ['15 años', .3, .3, .4], cumple: ['Cumpleaños', .45, .15, .4], empresa: ['Evento de empresa', .4, .35, .25], previa: ['Previa', .5, 0, .5] };
const d = store.get('dl-event', { type: 'cumple', people: 30, hours: 5, date: '', branch: 'lasalle', name: '', note: '' }), f = $('#rf'); let st = 0;
$('#r-type').innerHTML = Object.entries(T).map(([k, v]) => `<label><input type="radio" name="type" value="${k}" ${d.type === k ? 'checked' : ''}><span>${v[0]}</span></label>`).join('');
$('#r-branch').innerHTML = BRANCHES.map(b => `<label><input type="radio" name="branch" value="${b.id}" ${d.branch === b.id ? 'checked' : ''}><span>${b.name}</span></label>`).join('');
for (const k of ['people', 'hours', 'date', 'name', 'note']) f.elements[k].value = d[k]; const now = new Date(Date.now() - 4 * 36e5); f.elements.date.min = now.toISOString().slice(0, 10);
// Rule of thumb: 1.5 drinks in the first hour and 0.8 per hour after. 24 beers per case, 5 glasses of wine and 15 mixed drinks per bottle.
export function estimate(x) { const [, beer, wine, mix] = T[x.type], n = x.people * (1.5 + .8 * (x.hours - 1)), r = []; if (beer) r.push(`${Math.max(1, Math.round(n * beer / 24))} cajas de cerveza`); if (wine) r.push(`${Math.max(1, Math.round(n * wine / 5))} botellas de vino o espumante`); if (mix) r.push(`${Math.max(1, Math.round(n * mix / 15))} botellas de destilado`); r.push(`${Math.ceil(x.people * .7 / 2)} bolsas de hielo de 2 kg`); return r; }
const nice = s => s ? new Date(s + 'T12:00:00').toLocaleDateString('es-BO', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
function text() { const b = branch(d.branch); return [`Hola DeLicor ${b.name}, quiero reservar bebidas para un evento.`, `Evento: ${T[d.type][0]}`, `Personas: ${d.people}`, `Duración: ${d.hours} horas`, d.date && `Fecha: ${nice(d.date)}`, d.name && `Nombre: ${d.name}`, d.note && `Detalle: ${d.note}`, '', 'Estimación de la web:', ...estimate(d).map(x => '- ' + x), '', '¿Me pasan una cotización?'].filter(x => x !== false && x !== '' || x === '').filter((x, i, a) => x || a[i - 1]).join('\n'); }
function sync() {
  Object.assign(d, Object.fromEntries(new FormData(f))); d.people = +d.people; d.hours = +d.hours; store.set('dl-event', d); $('#o-people').textContent = d.people >= 300 ? '300 o más' : d.people; $('#o-hours').textContent = d.hours + ' horas';
  const m = $('#wa-msg'); m.textContent = text(); $('#wa-name').textContent = 'DeLicor ' + branch(d.branch).name; $('#wa-st').textContent = status(branch(d.branch)).text; $('#r-go').href = wa(branch(d.branch).wa, text()); $('#wa-body').scrollTop = 1e6;
  $('#r-est').innerHTML = estimate(d).map(x => { const [n, ...r] = x.split(' '); return `<li><b>${n}</b> ${r.join(' ')}</li>`; }).join('');
}
function go(n) { const S = $$('.rs', f); st = Math.max(0, Math.min(S.length - 1, n)); S.forEach((s, i) => { s.hidden = i !== st; }); $$('#r-dots i').forEach((x, i) => x.classList.toggle('on', i <= st)); $('#r-prev').hidden = !st; $('#r-next').hidden = st === S.length - 1; $('#r-go').hidden = st !== S.length - 1; gsap.fromTo(S[st], { x: 40 }, { x: 0, duration: .55, ease: 'expo.out', clearProps: 'transform' }); }
f.addEventListener('input', sync); f.addEventListener('submit', e => e.preventDefault());
$('#r-next').addEventListener('click', () => { if (st === 1 && !d.date) { $('#r-date-e').hidden = false; f.elements.date.focus(); return; } $('#r-date-e').hidden = true; go(st + 1); $$('.rs', f)[st].querySelector('h3').focus({ preventScroll: true }); }); $('#r-prev').addEventListener('click', () => go(st - 1));
$('#r-go').addEventListener('click', e => { const ok = !!d.name.trim(); $('#r-name-e').hidden = ok; if (!ok) { e.preventDefault(); f.elements.name.focus(); } });
go(0); sync();
$('#o-list').innerHTML = OCC.map(([k, n, t, id, c]) => `<a href="/eventos#reservas" data-type="${k}" style="--t:${c}"><h3>${n}</h3><p>${t}</p>${P.has(id) ? `<img src="/img/cut/${id}.webp" alt="" loading="lazy" draggable="false">` : ''}</a>`).join('');
