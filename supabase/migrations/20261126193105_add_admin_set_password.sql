/*
# Allow the admin password to be changed from the app

1. Problem
- The admin password was seeded once by an earlier migration from a literal that is visible
  in the project source, and no function existed to change it, so the published credential
  was permanent.

2. New Functions
- `admin_set_password(p_current text, p_new text)` — verifies the current admin password,
  validates the new one, and replaces the bcrypt hash stored in `site_config`.
  - Requires the new password to be at least 12 characters and at most 200.
  - Rejects the shipped default literal so the published password cannot be re-set.
  - Rejects a new password identical to the current one.

3. Security
- SECURITY DEFINER with a fixed `search_path`, because `site_config` is unreachable by
  client roles on purpose.
- Authorization is the current password, checked through `private_verify_admin_password`,
  which also applies the failed-attempt lockout, so this function cannot be used as an
  unlimited guessing oracle either.
- EXECUTE granted to `anon, authenticated` (the site has no sign-in; the password is the gate).

4. Important notes
1. The password is stored only as a bcrypt hash; it cannot be read back or recovered.
2. The owner must change the password once, because the original one is public.
*/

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
END;
$$;

GRANT EXECUTE ON FUNCTION admin_set_password(text, text) TO anon, authenticated;
