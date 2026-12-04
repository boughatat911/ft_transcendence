BEGIN;

-- Add product column to purchases table for tracking the product name on each order
-- Length 100 chars matches frontend and backend validation
ALTER TABLE purchases ADD COLUMN IF NOT EXISTS product VARCHAR(100);

COMMIT;
