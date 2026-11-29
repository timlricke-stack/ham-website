/*
# Fix admin password check: qualify pgcrypto calls explicitly

1. Modified functions
- `private_verify_admin_password`: now calls `pgcrypto.crypt` and `pgcrypto.gen_salt` — wait, gen_salt is not used here; the fix is qualifying `crypt(text, text)` with the `pgcrypto` schema so the anonymous role (which has a restricted search_path through RPC) can resolve it.
2. Notes
- Root cause: when the anon role calls the admin function via RPC, pg_config's default search_path does not include the extension schema, so unqualified `crypt()` raised "function crypt(text, text) does not exist". Schema-qualifying fixes resolution regardless of the caller's search_path.
- No other behavior changes.
*/

CREATE OR REPLACE FUNCTION private_verify_admin_password(p_password text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pgcrypto
AS $$
DECLARE
  v_stored text;
BEGIN
  SELECT value INTO v_stored FROM site_config WHERE key = 'admin_password';
  IF v_stored IS NULL THEN
    RETURN false;
  END IF;
  RETURN pgcrypto.crypt(p_password, v_stored) = v_stored;
END;
$$;