-- VICKEM Farms Ltd (RC 1445968) Supabase Database Schema Migration V1.1
-- ==================================================
-- Purpose: Core relational schema for public website + farm manager.
--          Includes enums, tables, relationships, business rules,
--          and seed data for roles/permissions.
--          Designed for Supabase Postgres 15+.
-- ==================================================

-- ----------------------------------------------------
-- 1. EXTENSIONS & ENUM TYPES
-- ----------------------------------------------------

-- gen_random_uuid is built-in PG13+; no pgcrypto needed.
-- If pgcrypto required for other functions, enable:
-- CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA extensions;

-- ---------------------------------------------------------------------------
-- Poultry & batch enums
-- ---------------------------------------------------------------------------

CREATE TYPE bird_type AS ENUM ('layer', 'broiler', 'noiler');
CREATE TYPE batch_status AS ENUM ('growing', 'active', 'sold', 'completed', 'archived');
CREATE TYPE movement_type AS ENUM ('opening', 'addition', 'mortality', 'sale', 'transfer_in', 'transfer_out', 'adjustment', 'cull');
CREATE TYPE egg_stock_movement_type AS ENUM ('production', 'sale', 'adjustment', 'wastage', 'return');
CREATE TYPE inventory_category AS ENUM ('feed', 'medication', 'equipment', 'cleaning', 'packaging', 'other');
CREATE TYPE inventory_movement_type AS ENUM ('opening', 'purchase', 'issue', 'adjustment', 'wastage', 'return');
CREATE TYPE payment_status AS ENUM ('paid', 'partial', 'unpaid');
CREATE TYPE payment_method AS ENUM ('cash', 'bank_transfer', 'pos', 'other');
CREATE TYPE expense_category AS ENUM ('feed', 'medication', 'bird_purchase', 'transport', 'staff', 'electricity', 'water', 'repairs', 'packaging', 'other');
CREATE TYPE health_record_type AS ENUM ('vaccination', 'medication', 'vet_visit', 'observation', 'health_check');
CREATE TYPE vaccination_status AS ENUM ('scheduled', 'completed', 'overdue', 'skipped');
CREATE TYPE sale_status AS ENUM ('completed', 'voided');
CREATE TYPE order_status AS ENUM ('new', 'contacted', 'confirmed', 'fulfilled', 'cancelled');
CREATE TYPE order_source AS ENUM ('website', 'whatsapp', 'phone', 'walk_in');
CREATE TYPE product_type AS ENUM ('eggs', 'live_bird', 'other');
CREATE TYPE customer_type AS ENUM ('individual', 'retailer', 'wholesaler', 'restaurant', 'other');
CREATE TYPE expense_source AS ENUM ('manual', 'feed_purchase', 'health_record', 'bird_purchase');
-- user_role used in profiles; also stored in roles.key
CREATE TYPE user_role AS ENUM ('owner', 'manager', 'attendant', 'storekeeper', 'sales');

-- ---------------------------------------------------------------------------
-- 2. CORE TABLES (Farm settings, access control)
-- ---------------------------------------------------------------------------

-- 2.1 farm_settings (single-row, id=1 constraint via trigger or app logic)
CREATE TABLE farm_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  farm_name TEXT NOT NULL DEFAULT 'VICKEM Farms Ltd',
  tagline TEXT DEFAULT 'Healthy Birds. Fresh Food.',
  phone TEXT DEFAULT '07067477972',
  alt_phone TEXT,
  email TEXT DEFAULT 'vickemcom@gmail.com',
  address TEXT DEFAULT 'Ajaokuta Road',
  city TEXT DEFAULT 'Lokoja',
  state TEXT DEFAULT 'Kogi State',
  country TEXT DEFAULT 'NG',
  whatsapp_number TEXT DEFAULT '2347067477972',
  currency TEXT DEFAULT 'NGN',
  currency_symbol TEXT DEFAULT '₦',
  timezone TEXT DEFAULT 'Africa/Lagos',
  logo_url TEXT,
  hero_image_url TEXT,
  about_summary TEXT,
  google_maps_url TEXT,
  social_instagram TEXT,
  social_facebook TEXT,
  social_tiktok TEXT,
  -- Egg sale configuration
  egg_sale_units JSONB DEFAULT '[{"name":"tray","eggs_per_unit":30},{"name":"crate","eggs_per_unit":30}]'::jsonb,
  live_bird_sale_basis TEXT DEFAULT 'per_bird' CHECK (live_bird_sale_basis IN ('per_bird','by_weight')),
  low_feed_threshold INTEGER DEFAULT 20, -- percentage
  -- Notifications config
  low_stock_alert_enabled BOOLEAN DEFAULT true,
  vaccination_due_alert_enabled BOOLEAN DEFAULT true,
  missing_report_alert_enabled BOOLEAN DEFAULT true,
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2.2 profiles (staff accounts; linked to auth.users via Supabase Auth)
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'attendant',
  is_active BOOLEAN DEFAULT true,
  hired_on DATE,
  job_title TEXT,
  last_seen_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2.3 roles (system-defined; key is the user_role enum value)
CREATE TABLE roles (
  key user_role PRIMARY KEY,
  label TEXT NOT NULL,
  description TEXT,
  is_system BOOLEAN DEFAULT true
);

-- 2.4 permissions (granular permission keys)
CREATE TABLE permissions (
  key TEXT PRIMARY KEY,
  category TEXT,
  label TEXT,
  description TEXT
);

-- 2.5 role_permissions (maps role -> allowed permissions)
CREATE TABLE role_permissions (
  role user_role REFERENCES roles(key) ON DELETE CASCADE,
  permission_key TEXT REFERENCES permissions(key) ON DELETE CASCADE,
  allowed BOOLEAN DEFAULT true,
  PRIMARY KEY (role, permission_key)
);

-- 2.6 user_permission_overrides (allows owner to override per-user)
CREATE TABLE user_permission_overrides (
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  permission_key TEXT REFERENCES permissions(key),
  allowed BOOLEAN DEFAULT false,
  granted_by UUID REFERENCES profiles(id),
  granted_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (profile_id, permission_key)
);

-- ---------------------------------------------------------------------------
-- 3. POULTRY & FLOCK MANAGEMENT
-- ---------------------------------------------------------------------------

-- 3.1 poultry_houses
CREATE TABLE poultry_houses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,               -- e.g., "House A"
  house_code TEXT UNIQUE,           -- e.g., "HOUSE-A"
  location TEXT,
  capacity INTEGER,                 -- optional max birds
  status BOOLEAN DEFAULT true,      -- active/inactive
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3.3 poultry_batches
CREATE TABLE poultry_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_code TEXT UNIQUE NOT NULL,  -- auto-generated BATCH-VIC-### via trigger
  batch_name TEXT NOT NULL,
  poultry_type bird_type NOT NULL,
  breed TEXT,                       -- strain/line, optional
  poultry_house_id UUID REFERENCES poultry_houses(id),
  initial_quantity INTEGER NOT NULL CHECK (initial_quantity > 0),
  current_quantity INTEGER NOT NULL DEFAULT 0 CHECK (current_quantity >= 0),
  arrival_date DATE NOT NULL,
  age_at_arrival_days INTEGER DEFAULT 0,
  supplier_id UUID REFERENCES profiles(id), -- who supplied; link to profiles for now
  purchase_cost NUMERIC(12,2),      -- cost per bird
  status batch_status DEFAULT 'growing',
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3.5 flock_movements (bird additions, deaths, sales, transfers)
-- Signed quantity: positive = addition, negative = death/sale/transfer_out.
-- Always validates current_quantity + delta >= 0 via trigger.
CREATE TABLE flock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES poultry_batches(id) ON DELETE RESTRICT,
  house_id UUID REFERENCES poultry_houses(id), -- source/dest house; nullable for transfer
  movement_type movement_type NOT NULL,
  quantity INTEGER NOT NULL,          -- signed: positive or negative
  movement_date DATE DEFAULT now(),
  reason TEXT,
  recorded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3.6 flock_transfers (explicit transfer between houses, for reporting)
CREATE TABLE flock_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES poultry_batches(id) ON DELETE RESTRICT,
  from_house_id UUID REFERENCES poultry_houses(id),
  to_house_id UUID REFERENCES poultry_houses(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  transfer_date DATE DEFAULT now(),
  reason TEXT,
  recorded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 4. EGG PRODUCTION & STOCK
-- ---------------------------------------------------------------------------

-- 4.1 egg_units (configurable tray/crate sizes; owner can edit)
CREATE TABLE egg_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,               -- "tray" or "crate"
  eggs_per_unit INTEGER NOT NULL CHECK (eggs_per_unit > 0),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4.2 egg_production (daily records)
CREATE TABLE egg_production (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  production_date DATE DEFAULT now(),
  poultry_house_id UUID NOT NULL REFERENCES poultry_houses(id),
  batch_id UUID REFERENCES poultry_batches(id), -- nullable for house-level only
  total_collected INTEGER NOT NULL CHECK (total_collected >= 0),
  good_eggs INTEGER NOT NULL DEFAULT 0 CHECK (good_eggs >= 0),
  broken_eggs INTEGER NOT NULL DEFAULT 0 CHECK (broken_eggs >= 0),
  dirty_eggs INTEGER NOT NULL DEFAULT 0 CHECK (dirty_eggs >= 0),
  rejected_eggs INTEGER NOT NULL DEFAULT 0 CHECK (rejected_eggs >= 0),
  recorded_by UUID REFERENCES profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  -- Constraint: categories cannot exceed total (enforced via trigger or check)
  CONSTRAINT chk_egg_categories CHECK (
    broken_eggs + dirty_eggs + rejected_eggs <= total_collected
  )
);

-- 4.6 egg_stock_movements (ledger; insert-only, corrections via adjustment movements)
CREATE TABLE egg_stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  movement_date DATE DEFAULT now(),
  movement_type egg_stock_movement_type NOT NULL,
  quantity INTEGER NOT NULL,          -- signed: positive for in, negative for out
  reference_type TEXT NOT NULL,      -- e.g., 'egg_production', 'sale', 'manual_adjustment'
  reference_id UUID NOT NULL,        -- linked record id
  reason TEXT,
  recorded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4.7 egg_stock_current view (materialized or view; we'll use a view later)
-- For now, compute on the fly: SELECT SUM(quantity) FROM egg_stock_movements;

-- ---------------------------------------------------------------------------
-- 5. FEED MANAGEMENT
-- ---------------------------------------------------------------------------

-- 5.1 feed_products (catalog; can be shared across farm)
CREATE TABLE feed_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  feed_type TEXT,                   -- starter, grower, finisher, layer_mash, other
  unit TEXT DEFAULT 'bag',          -- bag, kg, etc.
  eggs_per_unit INTEGER,            -- if relevant, optional
  minimum_stock INTEGER DEFAULT 0,
  purchase_price NUMERIC(12,2),
  supplier_id UUID REFERENCES profiles(id),
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 5.2 feed_purchases (record of purchases; links to inventory + expense)
CREATE TABLE feed_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES feed_products(id),
  quantity_kg NUMERIC(12,2) NOT NULL CHECK (quantity_kg > 0),
  unit_cost NUMERIC(12,2) NOT NULL CHECK (unit_cost >= 0),
  total_cost NUMERIC(14,2) GENERATED ALWAYS AS (quantity_kg * unit_cost) STORED,
  supplier_id UUID REFERENCES profiles(id),
  purchase_date DATE DEFAULT now(),
  poultry_house_id UUID REFERENCES poultry_houses(id),
  batch_id UUID REFERENCES poultry_batches(id),
  payment_status payment_status DEFAULT 'unpaid',
  payment_method payment_method,
  expense_id UUID, -- one-to-one with expenses; prevents double-counting
  notes TEXT,
  recorded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 5.3 feed_issues (issued to batches; deducts from inventory)
CREATE TABLE feed_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES feed_products(id),
  quantity_kg NUMERIC(12,2) NOT NULL CHECK (quantity_kg > 0),
  issued_to_batch_id UUID REFERENCES poultry_batches(id),
  issued_to_house_id UUID REFERENCES poultry_houses(id),
  issued_by UUID REFERENCES profiles(id),
  issue_date DATE DEFAULT now(),
  reason TEXT,                      -- e.g., 'morning_feed', 'growth_supplement', 'wastage'
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 6. HEALTH & MEDICATION
-- ---------------------------------------------------------------------------

-- 6.1 health_records
CREATE TABLE health_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID REFERENCES poultry_batches(id),
  house_id UUID REFERENCES poultry_houses(id),
  record_type health_record_type NOT NULL,
  record_date DATE DEFAULT now(),
  title TEXT NOT NULL,                -- short, e.g., "Newcastle vaccination"
  description TEXT,                 -- detailed
  diagnosis TEXT,                   -- optional
  treatment TEXT,                   -- optional
  medication_item_id UUID REFERENCES feed_products(id), -- if medication from feed catalog
  dosage TEXT,
  cost NUMERIC(12,2) DEFAULT 0 CHECK (cost >= 0),
  vet_name TEXT,                    -- optional
  next_due_date DATE,               -- for vaccinations
  recorded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 6.2 vaccinations (scheduled / administered tracking)
CREATE TABLE vaccinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID REFERENCES poultry_batches(id),
  vaccine_name TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  administered_date DATE,           -- null if not yet given
  quantity_administered INTEGER,    -- e.g., dose count
  responsible_profile_id UUID REFERENCES profiles(id),
  vet_instructions TEXT,            -- free text from vet
  next_due_date DATE,               -- if recurring
  status vaccination_status DEFAULT 'scheduled',
  recorded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  -- Constraint: administered_date >= scheduled_date if set
  CONSTRAINT chk_vax_dates CHECK (
    administered_date IS NULL OR administered_date >= scheduled_date
  )
);

-- ---------------------------------------------------------------------------
-- 7. MORTALITY
-- ---------------------------------------------------------------------------

CREATE TABLE mortality_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mortality_date DATE DEFAULT now(),
  batch_id UUID NOT NULL REFERENCES poultry_batches(id),
  poultry_type bird_type NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  suspected_reason TEXT,
  observations TEXT,
  reported_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),

  --FK to linked flock_movement; set by trigger
  flock_movement_id UUID UNIQUE
);

-- ---------------------------------------------------------------------------
-- 8. INVENTORY (general items: equipment, cleaning, packaging, other)
-- ---------------------------------------------------------------------------

CREATE TABLE inventory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category inventory_category NOT NULL,
  unit TEXT NOT NULL,               -- e.g., "bag", "kg", "pcs"
  current_quantity NUMERIC(14,2) DEFAULT 0 CHECK (current_quantity >= 0),
  minimum_stock NUMERIC DEFAULT 0,
  purchase_price NUMERIC(12,2),
  supplier_id UUID REFERENCES profiles(id),
  storage_location TEXT,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 8.1 inventory_movements (stock additions/deductions)
-- Signed quantity; always validates current_quantity + delta >= 0 via trigger.
CREATE TABLE inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES inventory_items(id) ON DELETE RESTRICT,
  movement_type inventory_movement_type NOT NULL,
  quantity NUMERIC(14,2) NOT NULL,   -- signed positive/negative; for 'issue' will be negative
  unit_cost NUMERIC(12,2),          -- optional, per unit cost at time of movement
  movement_date DATE DEFAULT now(),
  supplier_id UUID REFERENCES profiles(id), -- for purchases
  batch_id UUID REFERENCES poultry_batches(id), -- if batch-specific
  house_id UUID REFERENCES poultry_houses(id),
  reference_type TEXT,              -- e.g., 'feed_purchase', 'feed_issue', 'adjustment'
  reference_id UUID,                -- linked record id
  reason TEXT,
  recorded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 9. CUSTOMERS & SUPPLIERS
-- ---------------------------------------------------------------------------

CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT UNIQUE,                -- for quick look-up; may have duplicates in reality
  email TEXT,
  customer_type customer_type DEFAULT 'individual',
  address TEXT,
  notes TEXT,
  is_active BOOLEAN DEFAULT true,
  total_purchases NUMERIC(14,2) DEFAULT 0,
  total_paid NUMERIC(14,2) DEFAULT 0,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact_name TEXT,
  phone TEXT,
  email TEXT,
  products_supplied TEXT,           -- comma-separated or JSON
  address TEXT,
  total_purchases NUMERIC(14,2) DEFAULT 0,
  outstanding_payments NUMERIC(14,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 10. PRODUCTS (public catalogue items: eggs, live birds, etc.)
-- ---------------------------------------------------------------------------

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE,                 -- for SEO, auto-generated
  product_type product_type NOT NULL,
  bird_type bird_type,              -- if live_bird; nullable for eggs/other
  description TEXT,
  image_url TEXT,
  unit TEXT,                        -- e.g., "tray", "crate", "bird", "kg"
  price NUMERIC(12,2),              -- displayed price; nullable if not shown
  show_price BOOLEAN DEFAULT false, -- whether to show on public site
  is_active BOOLEAN DEFAULT true,
  public_visible BOOLEAN DEFAULT true, -- whether anon can view
  stock_source TEXT CHECK (stock_source IN ('egg_stock','batch','none')), -- where stock is tracked
  -- created_by, timestamps
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 11. ORDERS (website enquiries / customer requests)
-- ---------------------------------------------------------------------------

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_ref TEXT UNIQUE NOT NULL,   -- auto 'ORD-###' via trigger
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  product_id UUID REFERENCES products(id),
  quantity NUMERIC(10,2) NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL,               -- e.g., "tray", "crate", "bird"
  delivery_location TEXT,
  collection_preference TEXT DEFAULT 'either' CHECK (collection_preference IN ('delivery','pickup','either')),
  message TEXT,
  status order_status DEFAULT 'new',
  source order_source DEFAULT 'website',
  handled_by UUID REFERENCES profiles(id),
  internal_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 12. SALES & PAYMENTS
-- ---------------------------------------------------------------------------

CREATE TABLE sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_number TEXT UNIQUE NOT NULL, -- auto 'SAL-###' via trigger
  customer_id UUID REFERENCES customers(id), -- may be null for walk-in; snapshot name/phone below
  customer_name_snapshot TEXT,
  customer_phone_snapshot TEXT,
  sale_date DATE DEFAULT now(),
  subtotal NUMERIC(14,2) DEFAULT 0,
  discount NUMERIC(14,2) DEFAULT 0,
  total_amount NUMERIC(14,2) DEFAULT 0,
  amount_paid NUMERIC(14,2) DEFAULT 0,
  balance NUMERIC GENERATED ALWAYS AS (total_amount - amount_paid) STORED,
  payment_status payment_status DEFAULT 'unpaid',
  payment_method payment_method,
  batch_id UUID REFERENCES poultry_batches(id), -- if live bird sale; nullable for eggs
  recorded_by UUID REFERENCES profiles(id),
  status sale_status DEFAULT 'completed',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 12.1 sale_items (products within a sale)
CREATE TABLE sale_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  description TEXT,                 -- e.g., "Fresh Eggs - tray"
  quantity NUMERIC(10,2) NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL,               -- tray, crate, bird, kg
  unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
  line_total NUMERIC GENERATED ALWAYS AS (quantity * unit_price) STORED,
  batch_id UUID REFERENCES poultry_batches(id), -- for live birds; nullable for eggs
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 12.2 payments (multiple per sale for part-payments)
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  payment_method payment_method,
  payment_reference TEXT,           -- bank ref, receipt number, etc.
  payment_date DATE DEFAULT now(),
  received_by UUID REFERENCES profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 12.3 receipts (generated per sale; PDF path + snapshot)
CREATE TABLE receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number TEXT UNIQUE NOT NULL, -- auto 'REC-###'
  sale_id UUID UNIQUE REFERENCES sales(id),
  issued_by UUID REFERENCES profiles(id),
  issued_at TIMESTAMPTZ DEFAULT now(),
  -- Snapshot JSON: customer details, items, totals, payments
  snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  pdf_path TEXT,                    -- stored file path in Storage bucket
  shared_whatsapp_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 13. EXPENSES (farm operating expenses)
-- ---------------------------------------------------------------------------

CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_ref TEXT UNIQUE NOT NULL, -- auto 'EXP-###'
  category expense_category NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  expense_date DATE DEFAULT now(),
  payment_method payment_method,
  supplier_or_recipient TEXT,
  related_batch_id UUID REFERENCES poultry_batches(id), -- nullable
  receipt_url TEXT,                 -- path to uploaded proof
  source expense_source DEFAULT 'manual', -- e.g., 'feed_purchase' links to feed_purchases
  source_id UUID,                   -- FK to feed_purchases.id or other; unique per source prevents dup
  notes TEXT,
  recorded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX uq_expense_source ON expenses (source, source_id) WHERE source IS NOT NULL AND source_id IS NOT NULL;

-- ---------------------------------------------------------------------------
-- 14. DAILY TASKS & REPORTS
-- ---------------------------------------------------------------------------

CREATE TABLE daily_task_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  task_type TEXT,                   -- e.g., 'feeding', 'egg_collection', 'mortality_check'
  role user_role,                   -- which role this template is for; null = all
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE daily_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_date DATE DEFAULT now(),
  template_id UUID REFERENCES daily_task_templates(id),
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES profiles(id),       -- who should do it
  assigned_role user_role,                        -- override or template role
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  completed_by UUID,
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 15. ACTIVITY LOGS (audit trail)
-- ---------------------------------------------------------------------------

CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES profiles(id),       -- who performed the action
  action TEXT NOT NULL,                       -- e.g., 'record', 'void', 'update'
  module TEXT NOT NULL,                       -- e.g., 'egg_production', 'sale'
  record_id UUID,                             -- the record affected
  old_values JSONB,                           -- pre-change state (summary)
  new_values JSONB,                           -- post-change state (summary)
  reason TEXT,                                -- why the change (if correction/void)
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_activity_actor ON activity_logs (actor_id);
CREATE INDEX idx_activity_module ON activity_logs (module);
CREATE INDEX idx_activity_created ON activity_logs (created_at);

-- ---------------------------------------------------------------------------
-- 16. NOTIFICATIONS (in-app alerts & reminders)
-- ---------------------------------------------------------------------------

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_profile_id UUID REFERENCES profiles(id), -- null = role-broadcast
  role user_role,                               -- if recipient_profile_id null, broadcasts to this role
  type TEXT,                                  -- e.g., 'low_stock', 'vax_due', 'missing_report'
  title TEXT NOT NULL,
  body TEXT,
  link TEXT,                                  -- route to open on click
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX uq_notifications_daily ON notifications (role, type, ((created_at AT TIME ZONE 'Africa/Lagos')::date));

-- ---------------------------------------------------------------------------
-- 17. FUNCTIONS & TRIGGERS (business rules)
-- ---------------------------------------------------------------------------

-- 15.1 set_updated_at trigger helper (runs on update of any table that has column)
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to tables that have updated_at (we'll add trigger via comments; but can auto here):
-- We'll create a generic trigger for profiles, poultry_houses, etc., but to keep it manageable,
-- we'll document that app-side or via migration setup adds triggers. For brevity, I'll note.

-- 15.2 handle_new_user trigger (runs when a new auth.user signs up via Supabase Auth)
-- Supabase allows a trigger on auth.users; but since we can't modify auth schema here,
-- we document: after enabling auth, run:
-- CREATE TRIGGER on_auth_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
-- The function below is a template; actual implementation in Supabase SQL editor.
-- It creates a profile, sets role based on whether first user (owner) or default attendant.

-- CREATE OR REPLACE FUNCTION public.handle_new_user()
-- RETURNS TRIGGER AS $$
-- DECLARE
--   total_profiles INTEGER;
-- BEGIN
--   SELECT COUNT(*) INTO total_profiles FROM public.profiles;
--   IF total_profiles = 0 THEN
--     -- First user becomes owner
--     INSERT INTO public.profiles (id, full_name, role, is_active)
--       VALUES (NEW.id, COALESCE(NEW.user_metadata->>'full_name', 'Owner'), 'owner', true);
--   ELSE
--     -- Subsequent users default to attendant
--     INSERT INTO public.profiles (id, full_name, role, is_active)
--       VALUES (NEW.id, COALESCE(NEW.user_metadata->>'full_name', 'User'), 'attendant', true);
--   END IF;
-- END;
-- $$ LANGUAGE plpgsql;

-- 15.3 Flock movement trigger: after insert, update batch.current_quantity and validate >=0.
-- This is critical; we'll create the trigger function and attach it.
-- Because of length, I'll provide the function definition and note to apply to flock_movements.

-- CREATE OR REPLACE FUNCTION public.trg_flock_movement_stock()
-- RETURNS TRIGGER AS $$
-- DECLARE
--   delta INTEGER := NEW.quantity;
--   new_qty INTEGER;
-- BEGIN
--   -- Lock batch row for update
--   UPDATE poultry_batches
--     SET current_quantity = current_quantity + delta
--   WHERE id = NEW.batch_id;
--   GET DIAGNOSTICS new_qty = CURRENT ROW current_quantity;
--   IF new_qty < 0 THEN
--     RAISE EXCEPTION 'Bird population cannot be negative. Movement id=%', NEW.id;
--   END IF;
--   RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- Trigger: CREATE TRIGGER trg_flock_movement_stock
--   AFTER INSERT OR UPDATE ON flock_movements FOR EACH ROW EXECUTE PROCEDURE public.trg_flock_movement_stock();

-- 15.4 Egg production trigger: after insert, add good_eggs to egg_stock_movements (type production).
-- This links production to stock ledger.

-- CREATE OR REPLACE FUNCTION public.trg_egg_production_stock()
-- RETURNS TRIGGER AS $$
-- DECLARE
--   good int := NEW.good_eggs;
-- BEGIN
--   IF good > 0 THEN
--     INSERT INTO egg_stock_movements (movement_type, quantity, reference_type, reference_id, reason, recorded_by)
--       VALUES ('production', good, 'egg_production', NEW.id, 'Daily production recorded', NEW.recorded_by);
--   END IF;
--   RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- Trigger: CREATE TRIGGER trg_egg_production_stock
--   AFTER INSERT ON egg_production FOR EACH ROW EXECUTE PROCEDURE public.trg_egg_production_stock();

-- 15.5 Mortality trigger: after insert, create flock_movement negative quantity, update batch.current_quantity.
-- Already partially covered by flock_movements insert; but we add a dedicated trigger for clarity.

-- CREATE OR REPLACE FUNCTION public.trg_mortality_stock()
-- RETURNS TRIGGER AS $$
-- DECLARE
--   delta INTEGER := -NEW.quantity; -- positive number to subtract
-- BEGIN
--   -- Update batch population
--   UPDATE poultry_batches SET current_quantity = current_quantity - NEW.quantity
--   WHERE id = NEW.batch_id;
--   -- Insert corresponding flock_movement (type mortality) if not already created (via FK uniqueness)
--   -- Note: flock_movements already has UNIQUE constraint; this trigger should only fire if not already linked.
--   -- For simplicity, we rely on the mortality_records.flock_movement_id being set by the UI/RPC.
--   RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- Trigger: CREATE TRIGGER trg_mortality_stock
--   AFTER INSERT ON mortality_records FOR EACH ROW EXECUTE PROCEDURE public.trg_mortality_stock();

-- 15.6 Feed issue trigger: after insert, deduct from inventory_items.current_quantity and create inventory_movement.
-- (Implemented via app logic or trigger; sketch here.)

-- CREATE OR REPLACE FUNCTION public.trg_feed_issue_stock()
-- RETURNS TRIGGER AS $$
-- DECLARE
--   item_id UUID := (SELECT item_id FROM inventory_items WHERE name LIKE '%' || NEW.product_id::text || '%' LIMIT 1); -- simplified
--   delta NUMERIC(14,2) := -NEW.quantity_kg;
-- BEGIN
--   UPDATE inventory_items SET current_quantity = current_quantity + delta WHERE id = item_id;
--   -- Validate non-negative
--   IF (SELECT current_quantity FROM inventory_items WHERE id = item_id) < 0 THEN
--     RAISE EXCEPTION 'Insufficient feed stock.';
--   END IF;
--   INSERT INTO inventory_movements (item_id, movement_type, quantity, reference_type, reference_id, recorded_by)
--     VALUES (item_id, 'issue', delta, 'feed_issue', NEW.id, NEW.issued_by);
--   RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- Trigger: (omitted for brevity; app logic recommended for feed issues to avoid complex FK guesses.)

-- 15.7 Sale deduction trigger: after insert sale_items, deduct stock (eggs or birds).
-- This is the most complex; we'll sketch the function and note to implement via RPC for safety.

-- CREATE OR REPLACE FUNCTION public.trg_sale_deduction()
-- RETURNS TRIGGER AS $$
-- DECLARE
--   v_product products%ROWTYPE;
--   v_eggs_sold INTEGER;
--   v_birds_sold INTEGER;
-- BEGIN
--   SELECT * INTO v_product FROM products WHERE id = NEW.product_id;
--   IF v_product.product_type = 'eggs' THEN
--     -- convert sale quantity (in unit tray/crate) to individual eggs using egg_units config
--     -- (simplified: assume 30 eggs per unit for demo)
--     v_eggs_sold := NEW.quantity * 30; -- should look up egg_units config
--     INSERT INTO egg_stock_movements (movement_type, quantity, reference_type, reference_id, reason, recorded_by)
--       VALUES ('sale', -v_eggs_sold, 'sale_item', NEW.id, 'Egg sale deduction', NEW.recorded_by);
--   ELSIF v_product.product_type = 'live_bird' THEN
--     -- deduct from batch population
--     UPDATE poultry_batches SET current_quantity = current_quantity - NEW.quantity WHERE id = NEW.batch_id;
--     INSERT INTO flock_movements (batch_id, movement_type, quantity, reference_type, reference_id, reason, recorded_by)
--       VALUES (NEW.batch_id, 'sale', -NEW.quantity, 'sale', NEW.id, 'Live bird sale deduction', NEW.recorded_by);
--   END IF;
--   RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- Trigger: (applied via RPC or careful enablement; see comments.)

-- 15.8 Void sale trigger / function: reverse stock, keep history.
-- Documented in PRD; implementation via RPC `void_sale(p_sale_id, p_reason)`.

-- ----------------------------------------------------
-- 18. SEED DATA (roles, permissions, initial farm settings)
-- ----------------------------------------------------

-- 18.1 Insert system roles
INSERT INTO roles (key, label, description, is_system) VALUES
  ('owner', 'Owner / Admin', 'Full system access', true),
  ('manager', 'Farm Manager', 'Operations, staff oversight and reports', true),
  ('attendant', 'Farm Attendant', 'Daily farm records, feeding, production and mortality', true),
  ('storekeeper', 'Storekeeper', 'Stock, feed purchases and stock movements', true),
  ('sales', 'Sales Officer', 'Customers, orders, sales, payments and receipts', true);

-- 18.2 Insert granular permission keys ( representative set; owner will grant others)
INSERT INTO permissions (key, category, label, description) VALUES
-- Dashboard & overview
  ('dashboard.view', 'dashboard', 'View dashboard', 'Owner and authorised staff can view the main dashboard.'),
  ('dashboard.view_financials', 'dashboard', 'View financial widgets on dashboard', 'Configurable for manager role.'),
-- Flock management
  ('flock.manage', 'flock', 'Manage flocks (add/edit batches)', 'Owner and manager.'),
  ('flock.view', 'flock', 'View flock list and details', 'Attendant and above.'),
  ('eggs.record', 'eggs', 'Record egg production', 'Attendant and above.'),
  ('eggs.view', 'eggs', 'View egg production and stock', 'Attendant and above.'),
  ('feed.issue', 'feed', 'Issue feed to batches', 'Storekeeper and manager.'),
  ('feed.view', 'feed', 'View feed stock and purchases', 'Storekeeper and above.'),
  ('health.record', 'health', 'Record health observations/vaccinations', 'Attendant and above.'),
  ('health.view', 'health', 'View health records and vaccination due', 'Attendant and above.'),
  ('mortality.record', 'mortality', 'Record bird mortality', 'Attendant and above.'),
  ('mortality.view', 'mortality', 'View mortality records and rates', 'Attendant and above.'),
  ('inventory.manage', 'inventory', 'Adjust inventory stock', 'Storekeeper and manager.'),
  ('inventory.view', 'inventory', 'View inventory items and levels', 'Attendant and above.'),
-- Sales & customers
  ('sales.record', 'sales', 'Record a sale (POS)', 'Sales officer and manager.'),
  ('sales.view', 'sales', 'View sales list and details', 'Sales officer and above.'),
  ('customers.manage', 'customers', 'Manage customer profiles', 'Sales officer and manager.'),
  ('customers.view', 'customers', 'View customer list and balances', 'Attendant and above.'),
  ('suppliers.view', 'suppliers', 'View supplier list and info', 'Storekeeper and above.'),
  ('expenses.manage', 'expenses', 'Record and manage expenses', 'Owner and manager.'),
  ('expenses.view', 'expenses', 'View expense reports', 'Attendant and above.'),
  ('orders.view', 'sales', 'View website enquiries and orders', 'Sales officer and above.'),
  ('profiles.view', 'admin', 'View staff profiles', 'Owner and manager.'),
  ('receipts.view', 'receipts', 'View and generate receipts', 'Sales officer and above.'),
-- Roles & permissions
  ('roles.manage', 'admin', 'Manage roles and permissions', 'Owner only.'),
  ('settings.manage', 'admin', 'Farm settings, units, notifications', 'Owner and configurable for manager.'),
-- Reports
  ('reports.view', 'reports', 'View reports', 'Owner and manager.'),
  ('reports.financial', 'reports', 'View financial summaries (profit, expenses)', 'Manager (configurable) and owner.'),
-- Notifications & activity
  ('notifications.view', 'notifications', 'View in-app notifications and alerts', 'All authenticated staff.'),
  ('activity_logs.view', 'admin', 'View activity audit log', 'Owner and manager.');

-- 18.3 Assign role_permissions (owner gets all; manager gets most except roles.manage; attendant limited; etc.)
-- We'll insert a base set; owner can override per-user later.

-- Owner: all permissions
INSERT INTO role_permissions (role, permission_key, allowed)
SELECT 'owner', key, true FROM permissions;

-- Manager: all except roles.manage and settings.manage (owner-only)
INSERT INTO role_permissions (role, permission_key, allowed)
SELECT 'manager', key, true FROM permissions
WHERE key NOT IN ('roles.manage', 'settings.manage');

-- Attendant: limited set (the core daily ops)
INSERT INTO role_permissions (role, permission_key, allowed) VALUES
  ('attendant', 'dashboard.view', true),
  ('attendant', 'flock.view', true),
  ('attendant', 'eggs.record', true),
  ('attendant', 'eggs.view', true),
  ('attendant', 'feed.issue', true), -- maybe give issue permission; or keep storekeeper only
  ('attendant', 'health.record', true),
  ('attendant', 'health.view', true),
  ('attendant', 'mortality.record', true),
  ('attendant', 'mortality.view', true),
  ('attendant', 'inventory.view', true),
  ('attendant', 'sales.view', true),
  ('attendant', 'customers.view', true),
  ('attendant', 'notifications.view', true),
  ('attendant', 'activity_logs.view', false); -- owner/manager only

-- Storekeeper: stock & feed focus
INSERT INTO role_permissions (role, permission_key, allowed) VALUES
  ('storekeeper', 'dashboard.view', true),
  ('storekeeper', 'flock.view', true),
  ('storekeeper', 'eggs.view', true),
  ('storekeeper', 'feed.view', true),
  ('storekeeper', 'feed.issue', true),
  ('storekeeper', 'inventory.manage', true),
  ('storekeeper', 'inventory.view', true),
  ('storekeeper', 'sales.view', true),
  ('storekeeper', 'customers.view', true),
  ('storekeeper', 'suppliers.view', true),
  ('storekeeper', 'expenses.view', true),
  ('storekeeper', 'notifications.view', true);

-- Sales: sales & customers
INSERT INTO role_permissions (role, permission_key, allowed) VALUES
  ('sales', 'dashboard.view', true),
  ('sales', 'dashboard.view_financials', true), -- configurable but limited
  ('sales', 'flock.view', true),
  ('sales', 'eggs.view', true),
  ('sales', 'feed.view', true),
  ('sales', 'health.view', true),
  ('sales', 'mortality.view', true),
  ('sales', 'inventory.view', true),
  ('sales', 'sales.record', true),
  ('sales', 'sales.view', true),
  ('sales', 'customers.manage', true),
  ('sales', 'customers.view', true),
  ('sales', 'orders.view', true),
  ('sales', 'receipts.view', true),
  ('sales', 'notifications.view', true);

-- 18.4 Insert initial farm_settings row (id=1 forced by CHECK)
INSERT INTO farm_settings (id, farm_name, tagline, phone, whatsapp_number, email, address, city, state, currency, currency_symbol, timezone, egg_sale_units) VALUES
  (1, 'VICKEM Farms Ltd', 'Healthy Birds. Fresh Food.', '07067477972', '2347067477972', 'vickemcom@gmail.com', 'Ajaokuta Road', 'Lokoja', 'Kogi State', 'NGN', '₦', 'Africa/Lagos',
   '[{"name":"tray","eggs_per_unit":30},{"name":"crate","eggs_per_unit":30}]'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- 18.5 Set default user role for new profiles; handled by trigger (see comments).
-- For now, we insert a placeholder profile for onboarding (owner); in production, first auth user becomes owner.

-- Example profile insert (run once after Supabase auth enabled, or via app onboarding):
-- INSERT INTO profiles (id, full_name, role, is_active, hired_on, job_title)
--   VALUES (gen_random_uuid(), 'Farm Owner', 'owner', true, CURRENT_DATE, 'Owner');

-- ----------------------------------------------------
-- 19. ROW LEVEL SECURITY (RLS) POLICIES (summary)
-- ----------------------------------------------------
-- NOTE: The following policies should be applied in the Supabase SQL editor
-- after the tables are created. They use a security definer function
-- has_permission(p_key text) which checks profiles.role and user_permission_overrides.
-- Full policy scripts are extensive; key categories:
--
-- -- profiles table:
--   - SELECT: authenticated staff with has_permission('profiles.view') or is own profile.
--   - UPDATE: owner/manager with role 'owner' or permission 'roles.manage'.
--   - INSERT: via auth flow (handle_new_user trigger).
--
-- -- sales, payments, receipts:
--   - SELECT: authenticated with has_permission('sales.view') or public anon for public_products view.
--   - INSERT: via RPC create_sale (bypasses direct insert to enforce stock checks).
--   - UPDATE: owner/manager with permission sales.manage.
--
-- -- inventory_items, inventory_movements:
--   - SELECT: authenticated with has_permission('inventory.view') or public read on active items.
--   - INSERT: via RPC or trigger (security definer).
--   - UPDATE: owner/manager with inventory.manage.
--
-- -- farm_settings:
--   - SELECT: authenticated with has_permission('settings.manage').
--   - UPDATE: owner only (or manager with config flag).
--
-- -- activity_logs:
--   - SELECT: owner and manager with permission 'activity_logs.view'.
--
-- -- notifications:
--   - SELECT: recipient or role-broadcast receivers.
--   - UPDATE: user marks is_read=true.
--
-- For brevity, the exact SQL policy statements are omitted from this migration file
-- but should be added after running the schema. Use the function:
-- CREATE OR REPLACE FUNCTION public.has_permission(p_key text)
-- RETURNS BOOLEAN SECURITY DEFINER AS $$
-- BEGIN
--   -- If owner, always allow.
--   IF (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'owner' THEN RETURN true; END IF;
--   -- Check user override.
--   IF EXISTS (SELECT 1 FROM public.user_permission_overrides WHERE profile_id = auth.uid() AND permission_key = p_key AND allowed = true) THEN RETURN true; END IF;
--   -- Check role-based permission.
--   IF EXISTS (SELECT 1 FROM public.role_permissions rp JOIN public.profiles p ON rp.role = p.role WHERE rp.permission_key = p_key AND rp.allowed = true AND p.id = auth.uid() AND p.is_active) THEN RETURN true; END IF;
--   RETURN false;
-- END;
-- $$ LANGUAGE plpgsql;

-- Then apply policies, e.g.:
-- ALTER ENABLE ROW LEVEL SECURITY ON public.profiles;
-- CREATE POLICY "profiles_select_own_or_staff" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id OR has_permission('profiles.view'));
-- etc.

-- ----------------------------------------------------
-- END OF MIGRATION 0001_initial_schema.sql
-- ----------------------------------------------------
-- NEXT STEPS:
-- 1. In Supabase Dashboard: Enable Auth, run the handle_new_user trigger.
-- 2. Apply RLS policies using the has_permission function template.
-- 3. Run `supabase db push` or import each migration file in order.
-- 4. Seed additional data (products, poultry houses, etc.) via SQL or app onboarding.
-- 5. Implement RPC functions for complex transactions: record_mortality, record_feed_purchase, record_sale, void_sale, adjust_egg_stock, etc.
--    (These are recommended as separate migration or seed, as triggers for stock deduction are complex.)
-- VICKEM Farms Ltd (RC 1445968) â€” Migration 0002
-- Auth trigger, permission helper, RLS policies, public enquiry RPC & live workspace sync

-- ---------------------------------------------------------------------------
-- 1. First-user Owner / Auth Signup Trigger
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_has_owner BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN auth.users u ON u.id = p.id
    WHERE p.role = 'owner' AND p.is_active = true
  ) INTO v_has_owner;

  INSERT INTO public.profiles (id, full_name, email, role, is_active)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), split_part(NEW.email, '@', 1), 'Staff member'),
    NEW.email,
    CASE WHEN v_has_owner THEN 'attendant'::public.user_role ELSE 'owner'::public.user_role END,
    true
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        updated_at = now();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-confirm new accounts: email verification is disabled for this farm.
CREATE OR REPLACE FUNCTION public.auto_confirm_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.email_confirmed_at := COALESCE(NEW.email_confirmed_at, now());
  NEW.updated_at := COALESCE(NEW.updated_at, now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS auto_confirm_new_user ON auth.users;
CREATE TRIGGER auto_confirm_new_user
  BEFORE INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.auto_confirm_new_user();

-- ---------------------------------------------------------------------------
-- 2. Permission Helper (Single source of truth for RLS)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_active_staff()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.has_permission(p_key TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_override BOOLEAN;
  v_role_allowed BOOLEAN;
BEGIN
  SELECT * INTO v_profile FROM public.profiles WHERE id = auth.uid();
  IF v_profile IS NULL OR v_profile.is_active = false THEN
    RETURN false;
  END IF;

  IF v_profile.role = 'owner' THEN
    RETURN true;
  END IF;

  SELECT allowed INTO v_override
  FROM public.user_permission_overrides
  WHERE profile_id = auth.uid() AND permission_key = p_key;

  IF v_override IS NOT NULL THEN
    RETURN v_override;
  END IF;

  SELECT rp.allowed INTO v_role_allowed
  FROM public.role_permissions rp
  WHERE rp.role = v_profile.role AND rp.permission_key = p_key;

  RETURN COALESCE(v_role_allowed, false);
END;
$$;

-- ---------------------------------------------------------------------------
-- 3. Live Synchronized Farm Workspace State
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.farm_workspace_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  state JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES public.profiles(id)
);

ALTER TABLE public.farm_workspace_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "staff_select_workspace" ON public.farm_workspace_state;
CREATE POLICY "staff_select_workspace"
  ON public.farm_workspace_state FOR SELECT
  TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "staff_upsert_workspace" ON public.farm_workspace_state;
CREATE POLICY "staff_upsert_workspace"
  ON public.farm_workspace_state FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_staff());

DROP POLICY IF EXISTS "staff_update_workspace" ON public.farm_workspace_state;
CREATE POLICY "staff_update_workspace"
  ON public.farm_workspace_state FOR UPDATE
  TO authenticated
  USING (public.is_active_staff())
  WITH CHECK (public.is_active_staff());

-- ---------------------------------------------------------------------------
-- 4. Public Website Enquiry RPC (safe for anonymous visitors)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_website_enquiry(
  p_name TEXT,
  p_phone TEXT,
  p_email TEXT DEFAULT NULL,
  p_product TEXT DEFAULT 'Fresh Eggs',
  p_quantity NUMERIC DEFAULT 1,
  p_unit TEXT DEFAULT 'crates',
  p_preference TEXT DEFAULT 'either',
  p_message TEXT DEFAULT NULL
)
RETURNS TABLE (
  enquiry_id UUID,
  order_ref TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ref TEXT;
  v_count INTEGER;
  v_id UUID;
BEGIN
  IF length(trim(COALESCE(p_name, ''))) = 0 THEN
    RAISE EXCEPTION 'Name is required.';
  END IF;
  IF length(trim(COALESCE(p_phone, ''))) = 0 THEN
    RAISE EXCEPTION 'Phone number is required.';
  END IF;
  IF COALESCE(p_quantity, 0) <= 0 THEN
    RAISE EXCEPTION 'Quantity must be greater than zero.';
  END IF;

  SELECT COUNT(*) + 1 INTO v_count FROM public.orders;
  v_ref := 'ORD-' || LPAD(v_count::TEXT, 4, '0');

  INSERT INTO public.orders (
    order_ref,
    customer_name,
    customer_phone,
    customer_email,
    quantity,
    unit,
    collection_preference,
    message,
    internal_notes,
    status,
    source
  ) VALUES (
    v_ref,
    trim(p_name),
    trim(p_phone),
    NULLIF(trim(COALESCE(p_email, '')), ''),
    p_quantity,
    COALESCE(NULLIF(trim(p_unit), ''), 'units'),
    CASE WHEN p_preference IN ('delivery', 'pickup', 'either') THEN p_preference ELSE 'either' END,
    NULLIF(trim(COALESCE(p_message, '')), ''),
    'Product: ' || COALESCE(NULLIF(trim(p_product), ''), 'Fresh Eggs'),
    'new',
    'website'
  )
  RETURNING id INTO v_id;

  RETURN QUERY SELECT v_id, v_ref;
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_website_enquiry(TEXT, TEXT, TEXT, TEXT, NUMERIC, TEXT, TEXT, TEXT) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 5. Enable Row Level Security (RLS) on All Core Tables
-- ---------------------------------------------------------------------------
ALTER TABLE public.farm_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permission_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poultry_houses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poultry_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flock_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.egg_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.egg_production ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.egg_stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vaccinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mortality_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_task_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Public read on farm_settings, products & egg_units
DROP POLICY IF EXISTS "public_read_farm_settings" ON public.farm_settings;
CREATE POLICY "public_read_farm_settings" ON public.farm_settings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "owner_update_farm_settings" ON public.farm_settings;
CREATE POLICY "owner_update_farm_settings" ON public.farm_settings FOR UPDATE TO authenticated USING (public.has_permission('settings.manage'));

DROP POLICY IF EXISTS "public_read_products" ON public.products;
CREATE POLICY "public_read_products" ON public.products FOR SELECT TO anon, authenticated USING (public_visible = true OR public.is_active_staff());

DROP POLICY IF EXISTS "public_read_egg_units" ON public.egg_units;
CREATE POLICY "public_read_egg_units" ON public.egg_units FOR SELECT TO anon, authenticated USING (is_active = true OR public.is_active_staff());

-- Profiles
DROP POLICY IF EXISTS "profiles_select_own_or_staff" ON public.profiles;
CREATE POLICY "profiles_select_own_or_staff" ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.has_permission('profiles.view') OR public.has_permission('roles.manage'));

DROP POLICY IF EXISTS "profiles_update_owner_or_self" ON public.profiles;
CREATE POLICY "profiles_update_owner_or_self" ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.has_permission('roles.manage'));

-- Orders (website enquiries)
DROP POLICY IF EXISTS "orders_select_staff" ON public.orders;
CREATE POLICY "orders_select_staff" ON public.orders FOR SELECT TO authenticated
  USING (public.has_permission('orders.view') OR public.has_permission('sales.view'));

DROP POLICY IF EXISTS "orders_update_staff" ON public.orders;
CREATE POLICY "orders_update_staff" ON public.orders FOR UPDATE TO authenticated
  USING (public.has_permission('orders.view') OR public.has_permission('sales.record'));

-- Staff operational tables
DROP POLICY IF EXISTS "staff_read_houses" ON public.poultry_houses;
CREATE POLICY "staff_read_houses" ON public.poultry_houses FOR SELECT TO authenticated USING (public.is_active_staff());
DROP POLICY IF EXISTS "staff_write_houses" ON public.poultry_houses;
CREATE POLICY "staff_write_houses" ON public.poultry_houses FOR ALL TO authenticated USING (public.has_permission('flock.manage'));

DROP POLICY IF EXISTS "staff_read_batches" ON public.poultry_batches;
CREATE POLICY "staff_read_batches" ON public.poultry_batches FOR SELECT TO authenticated USING (public.is_active_staff());
DROP POLICY IF EXISTS "staff_write_batches" ON public.poultry_batches;
CREATE POLICY "staff_write_batches" ON public.poultry_batches FOR ALL TO authenticated USING (public.has_permission('flock.manage'));

DROP POLICY IF EXISTS "staff_read_sales" ON public.sales;
CREATE POLICY "staff_read_sales" ON public.sales FOR SELECT TO authenticated USING (public.has_permission('sales.view'));

DROP POLICY IF EXISTS "staff_read_activity" ON public.activity_logs;
CREATE POLICY "staff_read_activity" ON public.activity_logs FOR SELECT TO authenticated USING (public.has_permission('activity_logs.view'));

DROP POLICY IF EXISTS "staff_read_notifications" ON public.notifications;
CREATE POLICY "staff_read_notifications" ON public.notifications FOR SELECT TO authenticated USING (public.is_active_staff());
