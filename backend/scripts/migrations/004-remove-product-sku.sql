BEGIN;

-- PostgreSQL removes indexes/constraints on this column automatically.
-- Product IDs and all references to products are unchanged.
ALTER TABLE products DROP COLUMN IF EXISTS sku;

COMMIT;
