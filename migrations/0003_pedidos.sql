CREATE TABLE orders (id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT NOT NULL UNIQUE, k TEXT NOT NULL UNIQUE, at INTEGER NOT NULL, upd INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'nuevo', times TEXT NOT NULL DEFAULT '{}', mode TEXT NOT NULL, branch TEXT NOT NULL, zone TEXT NOT NULL DEFAULT '', fee REAL, sub REAL NOT NULL, whenn TEXT NOT NULL DEFAULT 'ahora', eta TEXT NOT NULL DEFAULT '', pay TEXT NOT NULL, paid INTEGER NOT NULL DEFAULT 0, repl TEXT NOT NULL DEFAULT 'escribir', name TEXT NOT NULL, phone TEXT NOT NULL, addr TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', items TEXT NOT NULL);
CREATE INDEX orders_at ON orders(at);
CREATE INDEX orders_status ON orders(status, at);
CREATE TABLE stats (day TEXT NOT NULL, k TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day, k));

-- Catalogue cleanup. Every line checks the old value, so an edit made in the panel is never overwritten. No price changes.
UPDATE products SET off=1 WHERE id=70015 AND n='Beefeater Dry Gin' AND EXISTS (SELECT 1 FROM products x WHERE x.id=57649 AND x.off=0 AND x.p=products.p AND x.v=products.v);
UPDATE products SET off=1 WHERE id=70169 AND n='Beefeater Gin 40% Alcoh' AND EXISTS (SELECT 1 FROM products x WHERE x.id=62109 AND x.off=0 AND x.p=products.p AND x.v=products.v);
UPDATE products SET a='gin' WHERE a='vodka' AND n LIKE 'Beefeater%';
UPDATE products SET a='licores' WHERE a='cocteleria' AND id IN (57742,57744,57739);
UPDATE products SET n='Beefeater Dry Gin' WHERE id=62109 AND n='Beefeater Gin 40% Alcoh';
UPDATE products SET n='Casa Real Don Lucho de Oro' WHERE id=62483 AND n='Casa Real " Don Lucho de Oro';
UPDATE products SET n='Casa Real Don Lucho Café' WHERE id=70954 AND n='Casa Real " Don Lucho Cafe';
UPDATE products SET n='Casa Real Don Lucho Silver' WHERE id=58598 AND n='Casa Real " Don Lucho " Silver';
UPDATE products SET n='Ice Tea Life Durazno', v='500 ml' WHERE id=66379 AND n='Ice Tea Life Durazno 500ml' AND v='';
UPDATE products SET n='Skol Golden Lata', v='269 ml' WHERE id=67243 AND n='Skol Golden Lata 269' AND v='';
UPDATE products SET n='Paceñita Retornable', v='235 ml' WHERE id=65649 AND n='Paceñita Retornable 235mlx12(Liquido)' AND v='';
UPDATE products SET n='Prost Barley Rose', v='310 ml' WHERE id=71423 AND n='Prost Barley Rose 310mlx12' AND v='';
UPDATE products SET n='Santa Lokura Turquesa', v='473 ml' WHERE id=71501 AND n='Santa Lokura Turquesa 473mlx6' AND v='';
UPDATE products SET n='Pasankalla Tossitos Orgánica', v='150 g' WHERE id=71421 AND n='Pasankalla Tossitos Organica 150gx10' AND v='';
UPDATE products SET n='Nuvo Vodka', v='700 ml' WHERE id=66611 AND n='Nuvo Vodka 700m' AND v='';
UPDATE products SET n='Takis Fuego', v='28 g' WHERE id=71085 AND n='Takis Fuego 28.Gr a' AND v='';
UPDATE products SET n='Takis Fuego' WHERE id IN (71087,71086) AND n='Takis Fuego a';
UPDATE products SET n='Takis Xplosion' WHERE id IN (71090,71091) AND n='Takis Xplosion a';
UPDATE products SET n='Gin Ganesha Naranja y Mandarina' WHERE id=70770 AND n='Gin Ganesha Naranja /Manadarina';
UPDATE products SET n='Gin Ganesha Mora y Pétalos de Rosa' WHERE id=70771 AND n='Gin Ganesha Mora / Petalos de Rosa';
DELETE FROM meta WHERE key IN ('catalog','catalog_v');
