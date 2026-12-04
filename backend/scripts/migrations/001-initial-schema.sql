-- Baseline for a fresh database or one already synchronized with these entities.
BEGIN;
SET LOCAL search_path TO public;
SELECT pg_advisory_xact_lock(hashtext('sellerflow-schema'));

DO $$ BEGIN
  CREATE TYPE "public"."stock_movements_type_enum" AS ENUM('purchase', 'sale', 'adjustment', 'return');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "public"."purchases_status_enum" AS ENUM('pending', 'received', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "public"."sales_status_enum" AS ENUM('paid', 'refunded', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "public"."sales_payment_method_enum" AS ENUM('cash', 'tpe');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "public"."payments_method_enum" AS ENUM('cash', 'tpe');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS organizations (
  "id" SERIAL NOT NULL,
  "name" character varying NOT NULL,
  "business_type" character varying,
  "phone" character varying,
  "city" character varying,
  "address" character varying,
  "currency" character varying NOT NULL DEFAULT 'MAD',
  "language" character varying NOT NULL DEFAULT 'en',
  "date_format" character varying NOT NULL DEFAULT 'DD/MM/YYYY',
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP DEFAULT now(),
  CONSTRAINT "PK_6b031fcd0863e3f6b44230163f9" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS categories (
  "id" SERIAL NOT NULL,
  "organization_id" integer NOT NULL,
  "name" character varying NOT NULL,
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP DEFAULT now(),
  CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY ("id"),
  CONSTRAINT "FK_bfac25cac85a4c76e896d5cfa16" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS inventory (
  "id" SERIAL NOT NULL,
  "organization_id" integer NOT NULL,
  "name" character varying NOT NULL,
  "city" character varying NOT NULL,
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
  CONSTRAINT "PK_82aa5da437c5bbfb80703b08309" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS products (
  "id" SERIAL NOT NULL,
  "inventory_id" integer NOT NULL,
  "category_id" integer,
  "name" character varying NOT NULL,
  "description" text,
  "purchase_price" numeric(10,2) NOT NULL,
  "selling_price" numeric(10,2) NOT NULL,
  "stock_quantity" integer NOT NULL DEFAULT '0',
  "minimum_stock" integer NOT NULL DEFAULT '0',
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP DEFAULT now(),
  CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id"),
  CONSTRAINT "FK_834b52ac77bc55fc5d0eb014ae2" FOREIGN KEY ("inventory_id") REFERENCES "inventory"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "FK_9a5f6868c96e0069e699f33e124" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS activities (
  "id" SERIAL NOT NULL,
  "organization_id" integer NOT NULL,
  "user_id" integer,
  "type" character varying(50) NOT NULL,
  "description" text NOT NULL,
  "metadata" jsonb,
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),

  CONSTRAINT "PK_activities" PRIMARY KEY ("id"),
  CONSTRAINT "FK_activities_organization"
    FOREIGN KEY ("organization_id")
    REFERENCES "organizations"("id")
    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "IDX_activities_organization_created"
ON "activities" ("organization_id", "created_at" DESC);

CREATE TABLE IF NOT EXISTS stock_movements (
  "id" SERIAL NOT NULL,
  "product_id" integer NOT NULL,
  "user_id" integer,
  "type" "public"."stock_movements_type_enum" NOT NULL,
  "quantity" integer NOT NULL,
  "reference_id" character varying,
  "note" text,
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),
  CONSTRAINT "PK_57a26b190618550d8e65fb860e7" PRIMARY KEY ("id"),
  CONSTRAINT "FK_2c1bb05b80ddcc562cd28d826c6" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS suppliers (
  "id" SERIAL NOT NULL,
  "organization_id" integer NOT NULL,
  "name" character varying NOT NULL,
  "email" character varying,
  "phone" character varying,
  "address" character varying,
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP DEFAULT now(),
  CONSTRAINT "PK_b70ac51766a9e3144f778cfe81e" PRIMARY KEY ("id"),
  CONSTRAINT "FK_3e9f69576d3622550efafbd6e4b" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS purchases (
  "id" SERIAL NOT NULL,
  "organization_id" integer NOT NULL,
  "supplier_id" integer NOT NULL,
  "status" "public"."purchases_status_enum" NOT NULL DEFAULT 'pending',
  "note" text,
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP DEFAULT now(),
  CONSTRAINT "PK_1d55032f37a34c6eceacbbca6b8" PRIMARY KEY ("id"),
  CONSTRAINT "FK_856f2028ab174e3796303991efb" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "FK_d5fec047f705d5b510c19379b95" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS purchase_items (
  "id" SERIAL NOT NULL,
  "purchase_id" integer NOT NULL,
  "product_id" integer NOT NULL,
  "quantity" integer NOT NULL,
  "unit_price" numeric(10,2) NOT NULL,
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),
  CONSTRAINT "PK_e3d9bea880baad86ff6de3290da" PRIMARY KEY ("id"),
  CONSTRAINT "FK_607211d59b13e705a673a999ab5" FOREIGN KEY ("purchase_id") REFERENCES "purchases"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "FK_43694b2fa800ce38d2da9ce74d6" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS caisse_sessions (
  "id" SERIAL NOT NULL,
  "organization_id" integer NOT NULL DEFAULT '1',
  "user_id" integer,
  "open_time" TIMESTAMP NOT NULL DEFAULT now(),
  "close_time" TIMESTAMP,
  "opening_balance" numeric(10,2) NOT NULL DEFAULT '0',
  "closing_balance" numeric(10,2) NOT NULL DEFAULT '0',
  "expected_balance" numeric(10,2) NOT NULL DEFAULT '0',
  "difference" numeric(10,2) NOT NULL DEFAULT '0',
  "is_active" boolean NOT NULL DEFAULT true,
  CONSTRAINT "PK_d57656ca3eba0cc7b77ad235e78" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS sales (
  "id" SERIAL NOT NULL,
  "organization_id" integer NOT NULL DEFAULT '1',
  "user_id" integer,
  "caisse_session_id" integer NOT NULL,
  "customer_id" integer,
  "status" "public"."sales_status_enum" NOT NULL DEFAULT 'paid',
  "payment_method" "public"."sales_payment_method_enum" NOT NULL,
  "subtotal" numeric(10,2) NOT NULL DEFAULT '0',
  "discount" numeric(10,2) NOT NULL DEFAULT '0',
  "total" numeric(10,2) NOT NULL DEFAULT '0',
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP DEFAULT now(),
  CONSTRAINT "PK_4f0bc990ae81dba46da680895ea" PRIMARY KEY ("id"),
  CONSTRAINT "FK_49148837c1a7bdb269fc72bd28c" FOREIGN KEY ("caisse_session_id") REFERENCES "caisse_sessions"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS sale_items (
  "id" SERIAL NOT NULL,
  "sale_id" integer NOT NULL,
  "product_id" integer NOT NULL,
  "quantity" integer NOT NULL,
  "unit_price" numeric(10,2) NOT NULL,
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),
  CONSTRAINT "PK_5a7dc5b4562a9e590528b3e08ab" PRIMARY KEY ("id"),
  CONSTRAINT "FK_c210a330b80232c29c2ad68462a" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "FK_4ecae62db3f9e9cc9a368d57adb" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS payments (
  "id" SERIAL NOT NULL,
  "sale_id" integer NOT NULL,
  "method" "public"."payments_method_enum" NOT NULL,
  "amount" numeric(10,2) NOT NULL,
  "created_at" TIMESTAMP NOT NULL DEFAULT now(),
  CONSTRAINT "PK_197ab7af18c93fbb0c9b28b4a59" PRIMARY KEY ("id"),
  CONSTRAINT "FK_a9272c4415ef64294b104e378ac" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE UNIQUE INDEX IF NOT EXISTS "IDX_77fc37b8508399826a948cd9fc" ON "categories" ("organization_id", "name");
CREATE INDEX IF NOT EXISTS "IDX_0629673167b53d183512499abf" ON "stock_movements" ("product_id", "created_at");
CREATE UNIQUE INDEX IF NOT EXISTS "IDX_bea1ed5c33e3475dedb3803b39" ON "inventory" ("organization_id", "name");
CREATE UNIQUE INDEX IF NOT EXISTS "one_open_caisse_per_organization" ON "caisse_sessions" ("organization_id") WHERE is_active;

LOCK TABLE organizations IN SHARE ROW EXCLUSIVE MODE;
INSERT INTO organizations (id, name) VALUES (1, 'SellerFlow')
ON CONFLICT (id) DO NOTHING;

-- Account for the explicit organization ID without moving a sequence backwards.
SELECT setval('organizations_id_seq', GREATEST(last_value, (SELECT MAX(id) FROM organizations)))
FROM organizations_id_seq;

COMMIT;
