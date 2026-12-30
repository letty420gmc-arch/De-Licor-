# De Licor Santa Cruz

Website, online store, assistant (LÍA) and price editor for De Licor. Vite front end, Cloudflare Worker, D1 database, Workers AI.

| Page | What it does |
|---|---|
| `/` | Shelves with prices, today's combo, last order, Google ratings |
| `/tienda`, `/tienda/<pasillo>`, `/producto/<id>` | Aisles, search, filters (kept in the address), product with sizes and price per litre |
| `/armar` | 3D combo builder; the only page that loads Three.js |
| `/pedidos`, `/pedido/<token>` | Past orders on this device, live status, QR payment, order again |
| `/eventos`, `/sucursales`, `/nosotros` | Event calculator, branches and hours, story |
| `/privacidad`, `/terminos` | Legal texts |
| `/tienda/tabaco` | Adults only, plain list, never in search or on the home page; can be switched off in the panel |
| `/admin` | Orders, prices and products, sales, delivery zones, QR, change history |

## How an order works

1. The customer confirms on the site. The Worker checks prices, stock, hours and the delivery fee against the database, saves the order and gives it a number.
2. The customer sends it to the branch on WhatsApp with one tap. If the server is down, the same message still goes to WhatsApp without a number.
3. The branch moves it along in `/admin` (confirmed, preparing, on its way, delivered). The customer's page follows by itself.
4. The site never charges: it shows the shop's own bank QR and the exact total, and the branch ticks "Pago recibido" after checking the bank.

Delivery zones, fees and times are set in `/admin`, tab Entregas. With no zones, the site says the fee is to be confirmed. Name, phone, address and note are erased from orders after a year.

## Where things are

`src/shared.js`, `grupos.js`, `buscar.js` and `sucursales.js` have no page code, so the Worker and the tests use them too. `worker/pedidos.js` holds orders, settings and sales; `worker/index.js` the catalogue, panel, LÍA and page headers. Bottle pictures in `public/img/b` are cut from `tools/hojas` with `tools/recortes.py`. The build writes share pictures to `public/img/og`.

## Run it

```bash
npm install && npm run build
npx wrangler d1 migrations apply delicor --local
npx wrangler dev --port 4173
```

Local secrets go in `.dev.vars` (`ADMIN_INITIAL_PASSWORD`, `PEPPER`), which git ignores. `ADMIN_INITIAL_PASSWORD` works only until a password is chosen on the first login.

## Test

```bash
tools/reset-local.sh                     # fresh local database, then start the server
node tools/test.cjs                      # search, filters, checkout, tracking, server rules, LÍA, builder, events
GL=1 ONLY=5 node tools/test.cjs          # the builder with WebGL on
node tools/test-devices.cjs              # pictures and layout on 9 phones, tablets and computers (URL=... for the live site)
PW=<initial password> node tools/test-admin.cjs   # panel, orders, zones, QR, sales; run it last, local only
```

## Deploy

```bash
npm run build && npx wrangler d1 migrations apply delicor --remote && npx wrangler deploy
```

`public/data/catalogo.json` is the first load of the database and the fallback if it is unreachable. After launch, edit prices in `/admin`, not in that file.

## Online payment (QR and card)

Uses Libélula. The customer pays on Libélula's page, so card numbers never touch this site. It stays off until the Worker secret exists: `npx wrangler secret put LIBELULA_APPKEY`. Without it the shop offers the bank QR, cash, and card at the branch.
`worker/pagos.js` follows the public field names of their manual and was only tested against `tools/pago-prueba.mjs`: confirm the fields with Libélula and make one real payment before announcing it.
To test: run `node tools/pago-prueba.mjs`, start a second local shop with `--var LIBELULA_APPKEY:prueba --var LIBELULA_URL:http://localhost:4180`, then `PAY=http://localhost:4174/ node tools/test.cjs`.

## Loading screen

`src/carga.js` runs it on the site. `motion/carga` is the same animation as a HyperFrames film.
