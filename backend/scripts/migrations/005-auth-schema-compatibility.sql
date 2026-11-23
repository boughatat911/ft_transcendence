BEGIN;

-- Preserve Inventory/Caisse's existing organization IDs and legacy columns.
-- Old organizations have no known owner: leave ownerUserId null until assigned.
ALTER TABLE organizations
  ADD COLUMN IF NOT EXISTS organization_name varchar,
  ADD COLUMN IF NOT EXISTS "phoneNumber" varchar,
  ADD COLUMN IF NOT EXISTS "ownerUserId" integer,
  ADD COLUMN IF NOT EXISTS "createDat" timestamp DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN IF NOT EXISTS "updateDat" timestamp DEFAULT CURRENT_TIMESTAMP;

-- Auth inserts organization_name; the older seed still inserts name.
ALTER TABLE organizations ALTER COLUMN name SET DEFAULT '';
UPDATE organizations o SET organization_name = o.name
WHERE o.organization_name IS NULL AND o.name <> ''
  AND NOT EXISTS (SELECT 1 FROM organizations other WHERE other.id <> o.id AND (other.name = o.name OR other.organization_name = o.name));
UPDATE organizations SET "phoneNumber" = phone WHERE "phoneNumber" IS NULL AND phone IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS organizations_auth_name_unique ON organizations (organization_name);

DO $$ BEGIN
  CREATE TYPE users_role_enum AS ENUM ('admin', 'manager', 'cachier', 'accountant');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE TYPE invitations_role_enum AS ENUM ('admin', 'manager', 'cachier', 'accountant');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS users (
  id serial PRIMARY KEY,
  "FullName" varchar(150),
  email varchar(250) NOT NULL UNIQUE,
  password varchar NOT NULL,
  "phoneNumber" varchar,
  role users_role_enum NOT NULL DEFAULT 'admin',
  "isAccountVerified" boolean NOT NULL DEFAULT false,
  "verificationToken" varchar,
  "resetPasswordToken" varchar,
  organization_id integer REFERENCES organizations(id),
  "createDat" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updateDat" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'organizations_owner_user_fk' AND conrelid = 'organizations'::regclass) THEN
    ALTER TABLE organizations ADD CONSTRAINT organizations_owner_user_fk
      FOREIGN KEY ("ownerUserId") REFERENCES users(id);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS invitations (
  id serial PRIMARY KEY,
  token varchar NOT NULL,
  role invitations_role_enum NOT NULL,
  email varchar,
  organization_id integer NOT NULL,
  "DateExperation" timestamp NOT NULL,
  "acceptedAt" timestamp,
  "createDat" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updateDat" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);
COMMIT;
