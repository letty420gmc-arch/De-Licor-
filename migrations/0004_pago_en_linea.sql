-- Online payment: the page where the customer pays this order, and the payment company's own number for it.
ALTER TABLE orders ADD COLUMN pay_url TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN pay_tx TEXT NOT NULL DEFAULT '';
