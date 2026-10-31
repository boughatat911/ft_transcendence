BEGIN;

-- Keep this seed isolated and safe to rerun.
DELETE FROM stock_movements
WHERE product_id IN (
  SELECT id FROM products WHERE sku LIKE 'DEMO-STATUS-%'
);

DELETE FROM products
WHERE sku LIKE 'DEMO-STATUS-%';

DELETE FROM inventory
WHERE name = 'Product Status Demo Warehouse';

DELETE FROM categories
WHERE name = 'Product Status Demo Category';

DELETE FROM organizations
WHERE name = 'Product Status Demo Organization';

-- Repair sequences in databases that were populated manually.
SELECT setval('organizations_id_seq', COALESCE((SELECT MAX(id) FROM organizations), 1), true);
SELECT setval('inventory_id_seq', COALESCE((SELECT MAX(id) FROM inventory), 1), true);
SELECT setval('categories_id_seq', COALESCE((SELECT MAX(id) FROM categories), 1), true);
SELECT setval('products_id_seq', COALESCE((SELECT MAX(id) FROM products), 1), true);
SELECT setval('stock_movements_id_seq', COALESCE((SELECT MAX(id) FROM stock_movements), 1), true);

WITH new_organization AS (
  INSERT INTO organizations (name, currency, language, date_format)
  VALUES ('Product Status Demo Organization', 'MAD', 'en', 'DD/MM/YYYY')
  RETURNING id
),
new_inventory AS (
  INSERT INTO inventory (organization_id, name, city)
  SELECT id, 'Product Status Demo Warehouse', 'Casablanca'
  FROM new_organization
  RETURNING id, organization_id
),
new_category AS (
  INSERT INTO categories (organization_id, name)
  SELECT organization_id, 'Product Status Demo Category'
  FROM new_inventory
  RETURNING id, organization_id
)
INSERT INTO products (
  inventory_id,
  category_id,
  name,
  sku,
  description,
  purchase_price,
  selling_price,
  stock_quantity,
  minimum_stock
)
SELECT
  inventory.id,
  category.id,
  format('Demo Product %s', product_number),
  format('DEMO-STATUS-%s', lpad(product_number::text, 3, '0')),
  'Generated demo product for testing inventory stock statuses',
  (10 + product_number * 2)::numeric(10, 2),
  (18 + product_number * 3)::numeric(10, 2),
  CASE
    WHEN product_number BETWEEN 1 AND 7 THEN 20 + product_number
    WHEN product_number BETWEEN 8 AND 13 THEN product_number - 7
    ELSE 0
  END,
  CASE
    WHEN product_number BETWEEN 1 AND 7 THEN 5
    WHEN product_number BETWEEN 8 AND 13 THEN product_number - 7 + 1
    ELSE 3
  END
FROM new_inventory inventory
JOIN new_category category USING (organization_id)
CROSS JOIN generate_series(1, 20) AS product_number;

-- Add purchase history for products that have opening stock.
INSERT INTO stock_movements (
  product_id,
  type,
  quantity,
  reference_id,
  note
)
SELECT
  id,
  'purchase',
  stock_quantity,
  format('DEMO-OPENING-%s', sku),
  'Opening stock for generated demo data'
FROM products
WHERE sku LIKE 'DEMO-STATUS-%'
  AND stock_quantity > 0;

COMMIT;

SELECT
  p.id,
  p.name,
  p.sku,
  p.stock_quantity,
  p.minimum_stock,
  CASE
    WHEN p.stock_quantity = 0 THEN 'out_of_stock'
    WHEN p.stock_quantity <= p.minimum_stock THEN 'low_stock'
    ELSE 'in_stock'
  END AS stock_status
FROM products p
WHERE p.sku LIKE 'DEMO-STATUS-%'
ORDER BY p.id;
