-- VICKEM Farms Ltd (RC 1445968) — Migration 0004
-- Fix: new sign-ups became "attendant" after all auth users were deleted
-- because orphan rows in public.profiles were still counted. Also hardens
-- staff role changes and links profiles to auth.users with cascading deletes.

-- ---------------------------------------------------------------------------
-- 1. Robust signup trigger: only profiles backed by a real auth user count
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
-- 2. Recovery: if no active owner exists, promote the earliest real staff user
--    (this fixes the account that signed up as "Farm Attendant")
-- ---------------------------------------------------------------------------
UPDATE public.profiles p
SET role = 'owner', updated_at = now()
WHERE p.id = (
  SELECT p2.id
  FROM public.profiles p2
  JOIN auth.users u2 ON u2.id = p2.id
  WHERE p2.is_active = true
  ORDER BY u2.created_at ASC
  LIMIT 1
)
AND NOT EXISTS (
  SELECT 1
  FROM public.profiles po
  JOIN auth.users uo ON uo.id = po.id
  WHERE po.role = 'owner' AND po.is_active = true
);

-- ---------------------------------------------------------------------------
-- 3. Remove orphan profiles left behind by deleted auth users when possible
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  orphan RECORD;
BEGIN
  FOR orphan IN
    SELECT p.id
    FROM public.profiles p
    WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.id)
  LOOP
    BEGIN
      DELETE FROM public.profiles WHERE id = orphan.id;
    EXCEPTION WHEN foreign_key_violation THEN
      NULL;
    END;
  END LOOP;
END;
$$;

-- ---------------------------------------------------------------------------
-- 4. Link profiles to auth.users so future deletions cascade cleanly
--    (NOT VALID keeps any legacy rows that could not be removed)
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_id_auth_fkey'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_id_auth_fkey
      FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE NOT VALID;
  END IF;
END;
$$;

-- ---------------------------------------------------------------------------
-- 5. Guard: only the owner can change roles; nobody can disable themselves
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_profile_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.uid() IS NOT NULL AND NOT public.has_permission('roles.manage') THEN
      RAISE EXCEPTION 'Only the farm owner can change staff roles.';
    END IF;
  END IF;

  IF NEW.is_active IS DISTINCT FROM OLD.is_active THEN
    IF auth.uid() IS NOT NULL AND auth.uid() = OLD.id AND NEW.is_active = false THEN
      RAISE EXCEPTION 'You cannot disable your own account.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_guard_role_change ON public.profiles;
CREATE TRIGGER profiles_guard_role_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_role_change();
