-- VICKEM Farms Ltd (RC 1445968) — FRESH START
-- Run this once in Supabase → SQL Editor.
-- It deletes ALL login accounts (both old emails), removes leftover profiles,
-- and re-installs the signup triggers so the next account you create becomes
-- the farm Owner and needs no email verification.
-- Farm settings kept in farm_workspace_state are preserved.

-- ---------------------------------------------------------------------------
-- 0. Snapshot of current accounts (optional, for your records)
-- ---------------------------------------------------------------------------
SELECT u.id, u.email, u.email_confirmed_at, u.created_at,
       p.role, p.is_active
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
ORDER BY u.created_at;

-- ---------------------------------------------------------------------------
-- 1. Break foreign-key links to profiles so deletions cannot be blocked
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  fk RECORD;
BEGIN
  FOR fk IN
    SELECT tc.table_schema, tc.table_name, kcu.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu
      ON kcu.constraint_name = tc.constraint_name
     AND kcu.table_schema = tc.table_schema
    JOIN information_schema.constraint_column_usage ccu
      ON ccu.constraint_name = tc.constraint_name
     AND ccu.table_schema = tc.table_schema
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND tc.table_schema = 'public'
      AND ccu.table_schema = 'public'
      AND ccu.table_name = 'profiles'
      AND NOT (tc.table_schema = 'public' AND tc.table_name = 'profiles')
  LOOP
    BEGIN
      EXECUTE format('UPDATE %I.%I SET %I = NULL WHERE %I IS NOT NULL',
                     fk.table_schema, fk.table_name, fk.column_name, fk.column_name);
    EXCEPTION WHEN not_null_violation THEN
      NULL;
    END;
  END LOOP;
END;
$$;

-- ---------------------------------------------------------------------------
-- 2. Delete every login account (linked profiles are removed with them)
-- ---------------------------------------------------------------------------
DELETE FROM auth.users;

-- ---------------------------------------------------------------------------
-- 3. Remove leftover profiles not tied to any login account
-- ---------------------------------------------------------------------------
DELETE FROM public.profiles
WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = public.profiles.id);

-- ---------------------------------------------------------------------------
-- 4. Re-install the signup trigger: first real account becomes Owner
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

-- ---------------------------------------------------------------------------
-- 5. Re-install auto-confirm trigger (no email verification needed)
-- ---------------------------------------------------------------------------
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
-- 6. Verify: both counts should be 0 and both triggers should be listed
-- ---------------------------------------------------------------------------
SELECT (SELECT count(*) FROM auth.users) AS login_accounts,
       (SELECT count(*) FROM public.profiles) AS profiles,
       (SELECT count(*) FROM pg_trigger
         WHERE tgrelid = 'auth.users'::regclass AND NOT tgisinternal) AS auth_triggers;

-- Next step: go to the site, sign out / clear site data, then "Create account"
-- with joshuaprosper75@gmail.com — it will be Owner immediately.
