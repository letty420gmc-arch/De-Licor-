// Legal and help pages, all in one layout. The company data comes from the panel, so nothing here is invented.
import { $, T, bs, esc } from './core.js';
const WA = '<a href="https://wa.me/59176688887" target="_blank" rel="noopener">WhatsApp 766 88887</a>', DATE = 'Vigente desde el 30 de diciembre de 2026';
const who = () => { const l = T.legal || {}; return [l.razon && `Esta tienda la opera ${esc(l.razon)}${l.nit ? `, NIT ${esc(l.nit)}` : ''}.`, l.lic && `Licencia de funcionamiento ${esc(l.lic)}.`, 'Cuatro sucursales en Santa Cruz de la Sierra, Bolivia.', `Contacto: ${WA}${l.mail ? ` o <a href="mailto:${esc(l.mail)}">${esc(l.mail)}</a>` : ''}.`].filter(Boolean).join(' '); };
const fees = () => T.zones.length ? `<ul class="fees">${T.zones.map(z => `<li><span>${esc(z.n)}</span><b>${z.fee ? bs(z.fee) : 'gratis'}</b><small>${z.max ? `${z.min && z.min !== z.max ? z.min + ' a ' : ''}${z.max} min` : ''}</small></li>`).join('')}</ul><p>Si tu zona no está en la lista, la sucursal te confirma el costo antes de preparar el pedido.</p>` : '<p>El costo depende de tu zona. La sucursal te lo confirma antes de preparar el pedido, y recién ahí pagás el total.</p>';
const DOC = {
  terminos: ['Términos y condiciones', () => [
    ['Quiénes somos', `<p>${who()}</p>`],
    ['Solo mayores de 18', '<p>La Ley 259 prohíbe vender bebidas alcohólicas a menores de 18 años. Pedimos el carnet original al entregar y al recoger. Si no hay una persona mayor de edad con carnet, no entregamos el pedido. Tampoco vendemos a personas en estado de ebriedad.</p>'],
    ['Precios', '<p>Están en bolivianos. Vale el precio que ves al confirmar el pedido. Si hay un error evidente de precio o de stock te avisamos antes de preparar, y podés cancelar sin costo.</p>'],
    ['Tu pedido', '<p>Queda guardado con un número cuando lo confirmás en la página, y firme cuando la sucursal lo acepta. Hasta ese momento lo podés cancelar desde <a href="/pedidos">Mis pedidos</a>. Si ya habías pagado, te devolvemos todo.</p><p>Si algo se agota hacemos lo que elegiste: te escribimos, o lo cambiamos por algo similar y te avisamos el precio antes.</p>'],
    ['Envíos, pagos y cambios', '<p>Están explicados en <a href="/envios">Envíos y pagos</a> y en <a href="/cambios">Cambios, devoluciones y reclamos</a>, y son parte de estas condiciones.</p>'],
    ['Marcas e imágenes', `<p id="marcas">Los nombres, logos y etiquetas de cada bebida son de sus dueños. Los mostramos para identificar el producto que vendemos, y no significa que esas marcas patrocinen esta página. El nombre y el logo De Licor son de De Licor.</p><p>Si sos titular de una marca o de una imagen y querés que la corrijamos o la quitemos, escribinos por ${WA} y la revisamos.</p>`],
    ['LÍA', '<p>LÍA es un programa de inteligencia artificial y se puede equivocar. El precio y el stock que valen son los de la tienda.</p>'],
    ['Tus derechos', '<p>Nada de esto limita los derechos que te da la Ley 453 de derechos de usuarias, usuarios, consumidoras y consumidores. Se aplican las leyes de Bolivia.</p>']]],
  privacidad: ['Privacidad', () => [
    ['Qué guardamos', '<p>Cuando confirmás un pedido guardamos tu nombre, tu celular, la dirección de entrega, la nota que escribas, los productos y el monto. Sin eso no lo podemos preparar ni entregar.</p>'],
    ['Para qué', '<p>Para preparar, cobrar y entregar tu pedido, y para escribirte por ese pedido. No vendemos tus datos ni te mandamos publicidad que no pediste.</p>'],
    ['Quién lo ve', `<p>El equipo de De Licor y la persona que entrega. La página funciona en servidores de Cloudflare. Lo que mandás por WhatsApp queda en WhatsApp, con sus propias reglas.</p>${T.card ? '<p>Si pagás en línea, tu correo, los productos y el monto van a Libélula, la empresa que procesa el pago. Los datos de tu tarjeta los escribís en su página: De Licor no los ve ni los guarda.</p>' : ''}`],
    ['Cuánto tiempo', '<p>Un año. Después borramos el nombre, el celular, la dirección y la nota, y queda solo la venta para nuestras cuentas.</p>'],
    ['En tu teléfono', '<p>Tu pedido en curso, tus datos de entrega y la lista de tus pedidos se guardan en tu navegador para que no los escribas de nuevo. Los borrás desde <a href="/pedidos">Mis pedidos</a>. No usamos cookies de publicidad ni de seguimiento.</p>'],
    ['Estadísticas y seguridad', '<p>Contamos visitas y productos agregados como números por día, sin saber quién fue. Para frenar abusos guardamos la dirección IP hasta un día.</p>'],
    ['LÍA', '<p>Lo que le escribís se procesa con inteligencia artificial para responderte. No le mandes datos personales ni de pago.</p>'],
    ['Ver, corregir o borrar tus datos', `<p>Escribinos por ${WA} desde el mismo número con el que hiciste el pedido y lo hacemos.</p>`]]],
  envios: ['Envíos y pagos', () => [
    ['Cuánto cuesta el envío', fees()],
    ['Cuándo llega', '<p>Lo antes posible, o el día y la hora que elijas mientras la sucursal esté abierta. Los tiempos son estimados: la lluvia, el tráfico y las horas pico los pueden cambiar.</p>'],
    ['Al recibir', '<p>Tiene que recibir una persona mayor de 18 años con su carnet. Si no hay nadie, te escribimos para coordinar otra entrega.</p>'],
    ['Paso a recoger', '<p>Es gratis en las cuatro <a href="/sucursales">sucursales</a>. Te avisamos cuando esté listo.</p>'],
    ['Cómo pagás', T.card ? '<p>En línea con QR o con tarjeta de débito o crédito, en la página segura de Libélula, o en efectivo al recibir. El pago en línea se confirma solo.</p>' : '<p>Con QR desde la app de tu banco o en efectivo al recibir. En la sucursal también con tarjeta. El QR lo ves apenas confirmás el pedido, o te lo manda la sucursal.</p>'],
    ['Factura', '<p>Pedila en la nota del pedido, con tu NIT o carnet y tu razón social.</p>']]],
  cambios: ['Cambios, devoluciones y reclamos', () => [
    ['Si algo llegó mal', `<p>Revisá el pedido al recibirlo. Si algo está roto, equivocado o en mal estado, escribinos por ${WA} con el número de pedido y una foto. Lo cambiamos sin costo o te devolvemos el dinero, como prefieras.</p>`],
    ['Si te arrepentiste', '<p>Podés cancelar sin costo hasta que la sucursal confirme el pedido. Después escribinos: aceptamos botellas cerradas y con su sello, y el envío no se devuelve.</p>'],
    ['Cómo devolvemos el dinero', '<p>Por el mismo medio que usaste. Si pagaste con tarjeta, el banco puede tardar unos días en mostrarlo.</p>'],
    ['Presentar un reclamo', `<p id="reclamo">Escribinos por ${WA}${T.legal?.mail ? ` o a <a href="mailto:${esc(T.legal.mail)}">${esc(T.legal.mail)}</a>` : ''} con tu nombre, el número de pedido y qué pasó. Lo registramos y te respondemos por el mismo medio.</p><p>También podés acudir a la Dirección General de Defensa del Consumidor, línea gratuita <a href="tel:800101585">800-10-1585</a>. En Santa Cruz atiende en la calle Aroma, entre Celso Castedo y avenida Uruguay.</p>`]]],
  consumo: ['Consumo responsable', () => [
    ['Antes de brindar', '<ul class="tips"><li>Si vas a tomar, no manejes. Pedí un taxi o elegí quién maneja.</li><li>Comé algo y alterná con agua.</li><li>No tomes si estás embarazada, si tomás medicamentos o si sos menor de 18.</li><li>Guardá las botellas lejos de niñas, niños y adolescentes.</li></ul>'],
    ['Nuestra parte', '<p>Pedimos el carnet en cada entrega. No vendemos a menores ni a personas en estado de ebriedad. No vendemos entre las 3 y las 9 de la mañana, como manda la Ley 259.</p>'],
    ['Si te preocupa cuánto tomás', '<p>Hablalo con un médico o acercate a tu centro de salud más cercano. Pedir ayuda a tiempo funciona.</p>'],
    ['Emergencias', '<p>Si una persona no despierta, respira lento o vomita dormida, no la dejes sola, ponela de costado y buscá atención médica de inmediato.</p>']]],
};
export const LEGAL = Object.fromEntries(Object.entries(DOC).map(([k, v]) => [k, v[0]]));
export function legal(k) {
  const [t, f] = DOC[k], S = f(); $('#legal').innerHTML = `<header class="lg-h"><h1>${t}</h1><p>${DATE}</p></header><div class="lg-b"><nav aria-label="Información legal">${Object.entries(LEGAL).map(([x, n]) => `<a href="/${x}" ${x === k ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav><article>${S.map(([h, b]) => `<h2>${h}</h2>${b}`).join('')}</article></div>`; const c = $('#legal [aria-current]'), n = c.parentElement; n.scrollLeft = c.offsetLeft - 16;
}
// Footer: company line and the networks that are filled in on the panel.
export function footer() {
  const l = T.legal || {}; $('#ft-co').textContent = [l.razon, l.nit && `NIT ${l.nit}`, l.lic && `Licencia ${l.lic}`].filter(Boolean).join('. '); $('#ft-pay').textContent = T.card ? 'QR, tarjeta de débito o crédito y efectivo' : 'QR, efectivo y tarjeta en la sucursal';
  for (const [k, n] of [['fb', 'Facebook'], ['tt', 'TikTok']]) if (l[k]) $('#ft-net').insertAdjacentHTML('beforeend', `<li><a href="${esc(l[k])}" target="_blank" rel="noopener">${n}</a></li>`); if (l.mail) $('#ft-net').insertAdjacentHTML('beforeend', `<li><a href="mailto:${esc(l.mail)}">${esc(l.mail)}</a></li>`);
}
