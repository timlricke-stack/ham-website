/*
# Fix admin password check: use extensions schema for pgcrypto

1. Modified functions
- `private_verify_admin_password`: pgcrypto is installed in the `extensions` schema on this project (verified via pg_extension), not a schema named `pgcrypto`. The previous migration referenced a nonexistent schema, breaking password verification entirely.
- Now calls `extensions.crypt(text, text)` explicitly.
2. Notes
- No other behavior changes. Public SELECT on content tables unchanged.
*/

CREATE OR REPLACE FUNCTION private_verify_admin_password(p_password text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_stored text;
BEGIN
  SELECT value INTO v_stored FROM site_config WHERE key = 'admin_password';
  IF v_stored IS NULL THEN
    RETURN false;
  END IF;
  RETURN extensions.crypt(p_password, v_stored) = v_stored;
END;
$$;