-- VICKEM Farms Ltd (RC 1445968) — Migration 0002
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
  v_count INTEGER;
  v_role public.user_role;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.profiles;
  IF v_count = 0 THEN
    v_role := 'owner';
  ELSE
    v_role := 'attendant';
  END IF;

  INSERT INTO public.profiles (id, full_name, email, role, is_active)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), split_part(NEW.email, '@', 1), 'Staff member'),
    NEW.email,
    v_role,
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
