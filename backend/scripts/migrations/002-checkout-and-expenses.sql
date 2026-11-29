BEGIN;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS request_id uuid;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS request_fingerprint varchar;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS checkout_result jsonb;
CREATE UNIQUE INDEX IF NOT EXISTS sales_checkout_request ON sales (organization_id, request_id);
CREATE TABLE IF NOT EXISTS expenses (
  organization_id integer NOT NULL,
  id uuid NOT NULL,
  data jsonb NOT NULL,
  created_at timestamp NOT NULL DEFAULT now(),
  PRIMARY KEY (organization_id, id)
);
COMMIT;
