# Cook ledger: De Licor

Type: capped job, no time floor. Usage per window: not readable.
Gate: stills not yet approved by the owner. There is no offline final render, the site itself is the deliverable.

## Decisions
- Intake skipped, the prompt answered it.
- The two Instagram references are reels behind a login. Only their public cover images were studied, not the motion.
- "Lunem" read as Lumen style reactive light: bottles are relit in a shader and the premium cabinet follows the pointer.
- 191 of 979 catalogue items (tobacco, vape, pharmacy) left out because tobacco advertising is restricted in Bolivia. The owner can reverse this.
- Orders and bookings go out by WhatsApp. No online payment.
- Reference images and stills are not committed: the repository is public and the references belong to others.

## Rounds
- r01: all six worlds and all sections. Liquid looked like plastic, oranges were chalky.
- r02: new three strand liquid shader, warmer light, cabinet light fixed.
- r03: phone and tablet layouts, checkout and assistant panels.
- r04: larger tablet bottle, assistant flush on phones, filters in one row. Re-shot and reviewed.

## Measured
- `node tools/test.cjs`: all checks passed without WebGL (order and booking links, totals, search, filters, assistant, 360 px, tablet, reduced motion).
- `GL=1 ONLY=0 node tools/test.cjs`: cart and checkout suite passed with the 3D scene on.

## Not checked
- Fresh context critic scores: not run. All visual judgement above is the builder's own.
- Frame rate on a real phone or GPU: not measured.
- Safari and Firefox: not tested.

## Full website and backend
- One landing page became six pages with real addresses, plus `/admin`.
- Checked: store, checkout, booking and page suite; admin and API suite; WebGL suite. Screens reviewed at 1440 and 390 px.
- Bug found and fixed: Enter on a large price change dismissed its own confirmation.
- Not measured: real phones, Safari, Firefox, live AI answers.
