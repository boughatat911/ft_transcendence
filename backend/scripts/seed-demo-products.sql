BEGIN;

LOCK TABLE organizations, inventory, categories, products, stock_movements IN SHARE ROW EXCLUSIVE MODE;
INSERT INTO organizations (id, name) VALUES (1, 'SellerFlow')
ON CONFLICT (id) DO NOTHING;

-- Account for the explicit organization ID without moving a sequence backwards.
SELECT setval('organizations_id_seq', GREATEST(last_value, (SELECT MAX(id) FROM organizations)))
FROM organizations_id_seq;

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
  VALUES (1, 'Product Status Demo Warehouse', 'Casablanca')
  ON CONFLICT (organization_id) DO UPDATE SET organization_id = EXCLUDED.organization_id
  RETURNING id, organization_id
),
new_category AS (
  INSERT INTO categories (organization_id, name)
  VALUES (1, 'Product Status Demo Category')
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

COMMIT;

SELECT
  p.id,
  p.name,
  p.stock_quantity,
  p.minimum_stock,
  CASE
    WHEN p.stock_quantity = 0 THEN 'out_of_stock'
    WHEN p.stock_quantity <= p.minimum_stock THEN 'low_stock'
    ELSE 'in_stock'
  END AS stock_status
FROM products p
JOIN inventory i ON i.id = p.inventory_id
WHERE i.organization_id = 1
  AND p.description = 'Generated demo product for testing inventory stock statuses'
  AND p.name ~ '^Demo Product ([1-9]|1[0-9]|20)$'
ORDER BY p.id;
