CREATE TABLE IF NOT EXISTS pinaz_catalog (id integer PRIMARY KEY CHECK(id=1), data jsonb NOT NULL, updated_at timestamptz DEFAULT now());
CREATE TABLE IF NOT EXISTS pinaz_orders (id text PRIMARY KEY, customer_hash text NOT NULL, data jsonb NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','processing','completed','cancelled')), created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now());
CREATE INDEX IF NOT EXISTS pinaz_orders_customer_idx ON pinaz_orders(customer_hash,created_at DESC);
CREATE TABLE IF NOT EXISTS pinaz_login_limits (key text PRIMARY KEY, attempts integer NOT NULL DEFAULT 0, expires_at timestamptz NOT NULL);

CREATE TABLE IF NOT EXISTS pinaz_payment_settings (id integer PRIMARY KEY CHECK(id=1), data jsonb NOT NULL DEFAULT '{}'::jsonb);
CREATE TABLE IF NOT EXISTS pinaz_inventory_codes (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, product_id text NOT NULL, package_id text NOT NULL, encrypted_code text NOT NULL, fingerprint text NOT NULL UNIQUE, order_id text, line_no integer, created_at timestamptz DEFAULT now());
CREATE INDEX IF NOT EXISTS pinaz_inventory_available ON pinaz_inventory_codes(product_id,package_id) WHERE order_id IS NULL;
ALTER TABLE pinaz_orders ADD COLUMN IF NOT EXISTS fulfillment_lease timestamptz;
ALTER TABLE pinaz_orders ADD COLUMN IF NOT EXISTS payment_confirmed_at timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS pinaz_order_transaction_unique ON pinaz_orders((data->>'paymentTransaction')) WHERE data->>'paymentTransaction' IS NOT NULL;
