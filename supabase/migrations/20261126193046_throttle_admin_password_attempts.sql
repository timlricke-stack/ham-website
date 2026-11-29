/*
# Throttle admin password guessing

1. Problem
- The five `admin_*` content functions are callable by the `anon` role and each one verifies
  a password. Nothing recorded or limited failed attempts, so anyone on the internet could
  guess the admin password an unlimited number of times through the public REST endpoint.

2. New Tables
- `admin_auth_attempts` — one row per FAILED admin password verification.
  - `id` (uuid, primary key)
  - `attempted_at` (timestamptz, default now()) — when the failed attempt happened.

3. Security
- RLS enabled on `admin_auth_attempts` with no policies and no grants to `anon` or
  `authenticated`, so the table is unreachable through the data API. Only the
  SECURITY DEFINER verification function touches it.
- `private_verify_admin_password` now refuses to verify any password for 15 minutes once
  10 failures have been recorded inside that window, and records every failure itself.

4. Important notes
1. The lockout is global because this site has a single shared admin password and no
   per-user accounts. After a burst of wrong guesses the owner also has to wait out the
   window; that is the intended trade-off for a single-admin site.
2. Successful verifications are not recorded and do not count toward the limit.
3. Old attempt rows are pruned opportunistically (older than one day) on each failure.
*/

CREATE TABLE IF NOT EXISTS admin_auth_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attempted_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE admin_auth_attempts ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON admin_auth_attempts FROM anon, authenticated;

CREATE INDEX IF NOT EXISTS idx_admin_auth_attempts_time ON admin_auth_attempts (attempted_at DESC);

CREATE OR REPLACE FUNCTION private_verify_admin_password(p_password text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_stored text;
  v_failures integer;
  v_ok boolean;
BEGIN
  SELECT count(*) INTO v_failures
  FROM admin_auth_attempts
  WHERE attempted_at > now() - interval '15 minutes';

  IF v_failures >= 10 THEN
    RETURN false;
  END IF;

  SELECT value INTO v_stored FROM site_config WHERE key = 'admin_password';
  IF v_stored IS NULL OR p_password IS NULL THEN
    RETURN false;
  END IF;

  v_ok := extensions.crypt(p_password, v_stored) = v_stored;

  IF NOT v_ok THEN
    DELETE FROM admin_auth_attempts WHERE attempted_at < now() - interval '1 day';
    INSERT INTO admin_auth_attempts DEFAULT VALUES;
  END IF;

  RETURN v_ok;
END;
$$;

REVOKE EXECUTE ON FUNCTION private_verify_admin_password(text) FROM PUBLIC, anon, authenticated;
