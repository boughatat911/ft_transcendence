BEGIN;
CREATE TABLE IF NOT EXISTS product_imports (
  organization_id integer NOT NULL,
  user_id integer NOT NULL,
  request_id uuid NOT NULL,
  fingerprint varchar(64) NOT NULL,
  result jsonb NOT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (organization_id, user_id, request_id)
);
COMMIT;
