-- VICKEM Farms Ltd (RC 1445968) — Migration 0005
-- Removes email verification: every new account is auto-confirmed at signup,
-- and all existing unconfirmed accounts are activated immediately.

-- 1. Auto-confirm every new auth user on insert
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

-- 2. Activate every existing account that never confirmed their email
UPDATE auth.users
SET email_confirmed_at = COALESCE(email_confirmed_at, now()),
    updated_at = now()
WHERE email_confirmed_at IS NULL;

-- After running this, also turn OFF the "Confirm email" toggle in
-- Supabase Dashboard → Authentication → Sign In / Providers → Email,
-- so Supabase stops sending confirmation emails entirely.
