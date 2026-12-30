# Pantalla de carga De Licor

- Feeling: the second before a toast. Personality: playful, one idea only: the logo is a bottle and it fills with drink.
- Constants: `power2.inOut` for liquid, `power3.out` for the jump. Quick .13 s, standard .34 s, slow .8 s. Everything enters as liquid, from below.
- Hero moment: 2.45 s, the full bottle pops. The background and the legal line stay still so it lands.

| Time | On screen | Moves |
| --- | --- | --- |
| 0.00 to 2.30 | Real logo as a dark silhouette, filling. "VENTA PROHIBIDA A MENORES DE 18 AÑOS DE EDAD" | Liquid level, two waves, foam line, bubbles |
| 2.30 to 3.10 | Full logo | Squash, jump, 14 drops out of the neck |
| 2.75 to 3.60 | Orange drink pours over the screen | Wave from the bottom |
| 3.60 to 6.00 | The store's real first page | Settles, holds |

No sound: a web page loads in silence. The website version is `src/carga.js`: same waves and timing, but the level follows the real loading progress.
