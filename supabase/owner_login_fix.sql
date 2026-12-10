-- VICKEM Farms Ltd (RC 1445968) — OWNER LOGIN FIX
-- Run this once in Supabase → SQL Editor.
-- It:
--   1. Shows every login account and its current role.
--   2. Activates (confirms) the owner emails.
--   3. Creates or updates the owner profile rows as role = owner, active.
--   4. Installs a secure server-side role lookup the app can use as a fallback.
-- Safe to run more than once.

-- ---------------------------------------------------------------------------
-- 1. Snapshot: what exists right now
-- ---------------------------------------------------------------------------
SELECT u.id, u.email, u.email_confirmed_at, u.created_at,
       p.full_name, p.role, p.is_active
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
ORDER BY u.created_at;

-- ---------------------------------------------------------------------------
-- 2. Activate the owner accounts (no email verification)
-- ---------------------------------------------------------------------------
UPDATE auth.users
SET email_confirmed_at = COALESCE(email_confirmed_at, now()),
    updated_at = now()
WHERE email_confirmed_at IS NULL
  AND lower(email) IN ('joshuaprosper75@gmail.com', 'theprosy7@gmail.com');

-- ---------------------------------------------------------------------------
-- 3. Create or update the owner profiles
-- ---------------------------------------------------------------------------
INSERT INTO public.profiles (id, full_name, email, role, is_active)
SELECT u.id,
       COALESCE(NULLIF(u.raw_user_meta_data->>'full_name', ''), split_part(u.email, '@', 1), 'Farm Owner'),
       u.email,
       'owner'::public.user_role,
       true
FROM auth.users u
WHERE lower(u.email) IN ('joshuaprosper75@gmail.com', 'theprosy7@gmail.com')
ON CONFLICT (id) DO UPDATE
  SET role = 'owner'::public.user_role,
      is_active = true,
      email = EXCLUDED.email,
      updated_at = now();

-- ---------------------------------------------------------------------------
-- 4. Secure fallback the app can call with the signed-in user's own session.
--    SECURITY DEFINER means it works even when table policies block reads.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.my_profile()
RETURNS TABLE (full_name text, role public.user_role, is_active boolean, email text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_has_owner boolean;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid()) THEN
    SELECT EXISTS (
      SELECT 1
      FROM public.profiles p
      JOIN auth.users u ON u.id = p.id
      WHERE p.role = 'owner' AND p.is_active = true
    ) INTO v_has_owner;

    INSERT INTO public.profiles (id, full_name, email, role, is_active)
    SELECT auth.uid(),
           COALESCE(NULLIF(u.raw_user_meta_data->>'full_name', ''), split_part(u.email, '@', 1), 'Staff member'),
           u.email,
           CASE WHEN v_has_owner THEN 'attendant'::public.user_role ELSE 'owner'::public.user_role END,
           true
    FROM auth.users u
    WHERE u.id = auth.uid()
    ON CONFLICT (id) DO NOTHING;
  END IF;

  RETURN QUERY
    SELECT p.full_name, p.role, p.is_active, p.email
    FROM public.profiles p
    WHERE p.id = auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION public.my_profile() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_profile() TO authenticated;

-- ---------------------------------------------------------------------------
-- 5. Final result: your emails should show role = owner, is_active = true
-- ---------------------------------------------------------------------------
SELECT u.email, p.role, p.is_active
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
ORDER BY u.created_at;

-- If your email does not appear in the first result at all, create the
-- account in the app first (Create account), then run this script again.
