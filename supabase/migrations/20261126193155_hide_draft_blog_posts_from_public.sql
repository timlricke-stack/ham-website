/*
# Hide draft blog posts from the public data API

1. Problem
- `blog_posts` had a public SELECT policy with the predicate `true`, and drafts were
  excluded only by a filter in the frontend query. Anyone could request the table directly
  with `is_draft=eq.true` and read unpublished articles the owner had chosen to hide.

2. Modified Security
- Policy `public_read_blog_posts` on `blog_posts` now reads `USING (is_draft = false)`,
  so published posts stay fully public and drafts are invisible to `anon`/`authenticated`.

3. New Functions
- `admin_list_blog_posts(p_password text)` — returns every post, drafts included, after
  verifying the admin password. This is how the admin screen keeps listing drafts now that
  the public policy hides them.
  - SECURITY DEFINER with a fixed `search_path`; EXECUTE granted to `anon, authenticated`
    (the site has no sign-in; the password is the gate, and it is rate limited).

4. Important notes
1. Public pages are unaffected: they already filtered out drafts.
2. Deleting a draft from the admin screen still works, because deletion goes through
   `admin_delete_row`, which runs as the function owner and is not subject to the policy.
*/

DROP POLICY IF EXISTS "public_read_blog_posts" ON blog_posts;
CREATE POLICY "public_read_blog_posts" ON blog_posts FOR SELECT
TO anon, authenticated USING (is_draft = false);

CREATE OR REPLACE FUNCTION admin_list_blog_posts(p_password text)
RETURNS SETOF blog_posts
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT private_verify_admin_password(p_password) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  RETURN QUERY SELECT * FROM blog_posts ORDER BY published_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION admin_list_blog_posts(text) TO anon, authenticated;
