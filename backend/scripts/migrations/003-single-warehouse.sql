BEGIN;

-- Consolidate before adding the invariant. No product/history rows are deleted.
LOCK TABLE inventory, products IN ACCESS EXCLUSIVE MODE;

-- The obsolete per-warehouse product-code index must not block consolidation.
-- Migration 004 removes the old column; product IDs remain the identity.
DROP INDEX IF EXISTS "IDX_52e1fe076d7a072068b3eb764b";

-- Keep the original warehouse metadata and product assignments for audit.
CREATE TABLE IF NOT EXISTS warehouse_consolidation_archive (
  original_inventory_id integer PRIMARY KEY,
  organization_id integer NOT NULL,
  target_inventory_id integer NOT NULL,
  original_inventory jsonb NOT NULL,
  product_ids integer[] NOT NULL,
  archived_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO warehouse_consolidation_archive (
  original_inventory_id, organization_id, target_inventory_id,
  original_inventory, product_ids
)
SELECT i.id, i.organization_id, target.id, to_jsonb(i),
  ARRAY(SELECT p.id FROM products p WHERE p.inventory_id = i.id ORDER BY p.id)
FROM inventory i
JOIN (SELECT organization_id, MIN(id) AS id FROM inventory GROUP BY organization_id) target
  ON target.organization_id = i.organization_id
WHERE i.id <> target.id
ON CONFLICT (original_inventory_id) DO NOTHING;

UPDATE products p SET inventory_id = target.id
FROM inventory i
JOIN (SELECT organization_id, MIN(id) AS id FROM inventory GROUP BY organization_id) target
  ON target.organization_id = i.organization_id
WHERE p.inventory_id = i.id AND i.id <> target.id;

DELETE FROM inventory i
USING (SELECT organization_id, MIN(id) AS id FROM inventory GROUP BY organization_id) target
WHERE i.organization_id = target.organization_id AND i.id <> target.id;

CREATE UNIQUE INDEX IF NOT EXISTS one_inventory_per_organization ON inventory (organization_id);

-- Respect existing names/cities; provision missing warehouses for all businesses.
SELECT setval('inventory_id_seq', GREATEST(last_value, COALESCE((SELECT MAX(id) FROM inventory), 1)))
FROM inventory_id_seq;
INSERT INTO inventory (organization_id, name, city)
SELECT id, 'Main warehouse', COALESCE(city, '') FROM organizations
ON CONFLICT (organization_id) DO NOTHING;

COMMIT;
