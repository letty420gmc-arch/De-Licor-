# De Licor

Landing page and online store for De Licor, Santa Cruz, Bolivia.

    npm install
    npm run dev
    npm run build
    npm run preview          # then, in another terminal:
    node tools/test.cjs

- `src/data.js`: hero drinks, combos, branches, opening hours and WhatsApp numbers.
- `public/data/catalogo.json`: product and price snapshot taken from the current Odoo shop. It does not sync.
- `src/lia.js`: the assistant. It uses Claude where the host page offers it, then the endpoint in `VITE_LIA_API` if set (server not included), then a built in catalogue engine.
