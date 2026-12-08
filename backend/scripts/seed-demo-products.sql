-- Run after applying the schema migrations and creating an organization in the app.
-- Defaults to organization 2 for the existing make target. Override with psql -v organization_id=YOUR_ORG_ID.
-- Demo VAT values match the supported product DTO rates; existing products are never updated.
-- Re-running adds only missing demo products and their opening stock movements.
\set ON_ERROR_STOP on
\if :{?organization_id}
\else
  \set organization_id 1
\endif

BEGIN;
SELECT set_config('seed.organization_id', :'organization_id', true);

LOCK TABLE organizations, inventory, categories, products, stock_movements IN SHARE ROW EXCLUSIVE MODE;

-- Organizations are managed by auth (organization_name and ownerUserId).
-- Do not create an unowned legacy organization or assume it belongs to the user.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM organizations
    WHERE id = current_setting('seed.organization_id')::integer
  ) THEN
    RAISE EXCEPTION 'Organization % does not exist. Create it in the app and set seed.organization_id to its ID.',
      current_setting('seed.organization_id');
  END IF;
END $$;

-- Allow existing rows imported with explicit IDs.
SELECT setval('inventory_id_seq', MAX(id)) FROM inventory
HAVING MAX(id) >= (SELECT last_value FROM inventory_id_seq);
SELECT setval('categories_id_seq', MAX(id)) FROM categories
HAVING MAX(id) >= (SELECT last_value FROM categories_id_seq);
SELECT setval('products_id_seq', MAX(id)) FROM products
HAVING MAX(id) >= (SELECT last_value FROM products_id_seq);
SELECT setval('stock_movements_id_seq', MAX(id)) FROM stock_movements
HAVING MAX(id) >= (SELECT last_value FROM stock_movements_id_seq);

WITH new_inventory AS (
  INSERT INTO inventory (organization_id, name, city)
  SELECT id, 'Main warehouse', COALESCE(city, '')
  FROM organizations
  WHERE id = current_setting('seed.organization_id')::integer
  ON CONFLICT (organization_id) DO UPDATE SET organization_id = EXCLUDED.organization_id
  RETURNING id, organization_id
),
new_category AS (
  INSERT INTO categories (organization_id, name)
  VALUES (current_setting('seed.organization_id')::integer, 'Product Status Demo Category')
  ON CONFLICT (organization_id, name) DO UPDATE SET name = EXCLUDED.name
  RETURNING id, organization_id
),
new_products AS (
  INSERT INTO products (
    inventory_id,
    category_id,
    name,
    description,
    purchase_price,
    selling_price,
    vat_rate,
    stock_quantity,
    minimum_stock
  )
  SELECT
    inventory.id,
    category.id,
    format('Demo Product %s', product_number),
    'Generated demo product for testing inventory stock statuses',
    (10 + product_number * 2)::numeric(10, 2),
    (18 + product_number * 3)::numeric(10, 2),
    (ARRAY[0, 7, 10, 14, 20])[((product_number - 1) % 5) + 1],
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
  CROSS JOIN generate_series(1, 20) AS product_number
  WHERE NOT EXISTS (
    SELECT 1 FROM products existing
    WHERE existing.inventory_id = inventory.id
      AND existing.name = format('Demo Product %s', product_number)
      AND existing.description = 'Generated demo product for testing inventory stock statuses'
  )
  RETURNING id, stock_quantity
)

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
  format('DEMO-OPENING-%s', id),
  'Opening stock for generated demo data'
FROM new_products
WHERE stock_quantity > 0;

SELECT
  p.id,
  p.name,
  p.purchase_price,
  p.selling_price,
  p.vat_rate,
  p.stock_quantity,
  p.minimum_stock,
  CASE
    WHEN p.stock_quantity = 0 THEN 'out_of_stock'
    WHEN p.stock_quantity <= p.minimum_stock THEN 'low_stock'
    ELSE 'in_stock'
  END AS stock_status
FROM products p
JOIN inventory i ON i.id = p.inventory_id
WHERE i.organization_id = current_setting('seed.organization_id')::integer
  AND p.description = 'Generated demo product for testing inventory stock statuses'
  AND p.name ~ '^Demo Product ([1-9]|1[0-9]|20)$'
ORDER BY p.id;

COMMIT;
