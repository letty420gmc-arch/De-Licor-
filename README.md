# De Licor Santa Cruz

Website, online store, assistant (LÍA) and price editor for De Licor. Vite front end, Cloudflare Worker, D1 database, Workers AI.

| Page | What it does |
|---|---|
| `/` | Home: 3D hero, combos, Bolivian spirits, aisles |
| `/tienda`, `/tienda/<pasillo>`, `/producto/<id>` | Store, search, filters, product links to share |
| `/nosotros` | Story (text editable in the admin) |
| `/eventos` | Event calculator and WhatsApp booking |
| `/sucursales` | Branches, hours, questions |
| `/admin` | Prices, sold out, hidden, new products, photos, aisle-wide changes, history with undo |

Orders and bookings open WhatsApp with the message written. The site takes no payments: delivery is QR or cash, card is for branch pickup.

## Run it

```bash
npm install && npm run build
npx wrangler d1 migrations apply delicor --local
npx wrangler dev --port 4173
```

Local secrets go in `.dev.vars` (`ADMIN_INITIAL_PASSWORD`, `PEPPER`), which git ignores. `ADMIN_INITIAL_PASSWORD` works only until a password is chosen on the first login.

## Test

```bash
node tools/test.cjs                      # store, checkout, booking, assistant, phone and tablet
GL=1 ONLY=0 node tools/test.cjs          # the same first suite with WebGL on
node tools/test-devices.cjs              # product images and layout on 9 phones, tablets and desktops (URL=... for the live site)
tools/reset-local.sh && PW=<initial password> node tools/test-admin.cjs   # admin and API, local only
```

## Deploy

```bash
npm run build && npx wrangler d1 migrations apply delicor --remote && npx wrangler deploy
```

`public/data/catalogo.json` is the first load of the database and the fallback if it is unreachable. After launch, edit prices in `/admin`, not in that file.
