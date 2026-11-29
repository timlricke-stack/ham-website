/*
# Sign in once and use a short-lived admin session token

1. Problem
- The admin password was passed as an argument on every single admin write. Any failing
  statement records its arguments in the database logs, so the long-lived shared secret
  could end up written in plaintext where it does not belong.

2. New Tables
- `admin_sessions` — active admin sessions.
  - `id` (uuid, primary key)
  - `token_hash` (text, unique) — SHA-256 of the session token; the token itself is never stored.
  - `created_at` (timestamptz, default now())
  - `expires_at` (timestamptz, default now() + 12 hours)

3. New Functions
- `admin_login(p_password text)` — verifies the admin password once (through the rate-limited
  verifier), issues a random 32-byte session token valid for 12 hours, stores only its hash,
  and returns the token to the caller.

4. Modified Functions
- `private_verify_admin_password(p_password text)` — now accepts EITHER an unexpired session
  token OR the admin password. Token checks are not counted as password attempts; password
  failures are still recorded and still trigger the 15-minute lockout.
- `admin_set_password(p_current text, p_new text)` — now also deletes every active session,
  so changing the password signs out any existing admin session.

5. Security
- `admin_sessions` has RLS enabled, no policies, and no grants to `anon`/`authenticated`,
  so tokens cannot be read or forged through the data API.
- `admin_login` EXECUTE granted to `anon, authenticated`; it is rate limited by the same
  failed-attempt lockout.
- Expired sessions are pruned on each login.

6. Important notes
1. Existing `admin_*` functions are unchanged: the frontend simply passes the session token
   in place of the password, so the password itself is transmitted exactly once per sign-in.
2. Tokens are opaque random values; the hash stored here cannot be reversed into a token.
*/

CREATE TABLE IF NOT EXISTS admin_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '12 hours'
);

ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON admin_sessions FROM anon, authenticated;

CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions (expires_at DESC);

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
  IF p_password IS NULL OR length(p_password) = 0 THEN
    RETURN false;
  END IF;

  -- An unexpired session token is accepted and never counts as a password attempt.
  IF EXISTS (
    SELECT 1 FROM admin_sessions
    WHERE token_hash = encode(extensions.digest(p_password, 'sha256'), 'hex')
      AND expires_at > now()
  ) THEN
    RETURN true;
  END IF;

  SELECT count(*) INTO v_failures
  FROM admin_auth_attempts
  WHERE attempted_at > now() - interval '15 minutes';

  IF v_failures >= 10 THEN
    RETURN false;
  END IF;

  SELECT value INTO v_stored FROM site_config WHERE key = 'admin_password';
  IF v_stored IS NULL THEN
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

CREATE OR REPLACE FUNCTION admin_login(p_password text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_token text;
BEGIN
  IF NOT private_verify_admin_password(p_password) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  DELETE FROM admin_sessions WHERE expires_at < now();

  v_token := encode(extensions.gen_random_bytes(32), 'hex');

  INSERT INTO admin_sessions (token_hash)
  VALUES (encode(extensions.digest(v_token, 'sha256'), 'hex'));

  RETURN v_token;
END;
$$;

GRANT EXECUTE ON FUNCTION admin_login(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION admin_set_password(p_current text, p_new text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  IF NOT private_verify_admin_password(p_current) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_new IS NULL OR length(p_new) < 12 THEN
    RAISE EXCEPTION 'Invalid new password: it must be at least 12 characters long.';
  END IF;

  IF length(p_new) > 200 THEN
    RAISE EXCEPTION 'Invalid new password: it is too long.';
  END IF;

  IF p_new = 'pota-admin-73' THEN
    RAISE EXCEPTION 'Invalid new password: that password is publicly known, please choose another.';
  END IF;

  IF p_new = p_current THEN
    RAISE EXCEPTION 'Invalid new password: it must be different from the current one.';
  END IF;

  UPDATE site_config
  SET value = extensions.crypt(p_new, extensions.gen_salt('bf'))
  WHERE key = 'admin_password';

  DELETE FROM admin_auth_attempts;
  DELETE FROM admin_sessions;
END;
$$;

GRANT EXECUTE ON FUNCTION admin_set_password(text, text) TO anon, authenticated;
