/*
# Lock content writes behind admin password (fixed activity grant signature)

1. Security changes
- Removes open public write policies/grants on products, blog_posts, activities; replaces writes with password-verified SECURITY DEFINER functions.
- Admin password stored bcrypt-hashed in `site_config` (RLS on, no client grants).
- This revision corrects the EXECUTE grant for admin_create_activity — it must list NINE argument types (password, title, type, location, park_reference, date, description, contacts, image). Earlier attempts granted an eight-type signature that matched no function.
- Public SELECT on content tables unchanged.
2. Notes
- Initial admin password: 'pota-admin-73' (stored hashed).
*/

CREATE TABLE IF NOT EXISTS site_config (
  key text PRIMARY KEY,
  value text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON site_config FROM anon, authenticated;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO site_config (key, value)
VALUES ('admin_password', crypt('pota-admin-73', gen_salt('bf')))
ON CONFLICT (key) DO NOTHING;

REVOKE INSERT, UPDATE, DELETE ON products FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON blog_posts FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON activities FROM anon, authenticated;

DROP POLICY IF EXISTS "public_insert_products" ON products;
DROP POLICY IF EXISTS "public_update_products" ON products;
DROP POLICY IF EXISTS "public_delete_products" ON products;
DROP POLICY IF EXISTS "public_insert_blog_posts" ON blog_posts;
DROP POLICY IF EXISTS "public_update_blog_posts" ON blog_posts;
DROP POLICY IF EXISTS "public_delete_blog_posts" ON blog_posts;
DROP POLICY IF EXISTS "public_insert_activities" ON activities;
DROP POLICY IF EXISTS "public_update_activities" ON activities;
DROP POLICY IF EXISTS "public_delete_activities" ON activities;

CREATE OR REPLACE FUNCTION private_verify_admin_password(p_password text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_stored text;
BEGIN
  SELECT value INTO v_stored FROM site_config WHERE key = 'admin_password';
  IF v_stored IS NULL THEN
    RETURN false;
  END IF;
  RETURN crypt(p_password, v_stored) = v_stored;
END;
$$;

REVOKE EXECUTE ON FUNCTION private_verify_admin_password(text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION admin_create_product(
  p_password text,
  p_name text,
  p_description text,
  p_category text,
  p_price text,
  p_affiliate_url text,
  p_featured boolean,
  p_image_url text,
  p_sort_order integer
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF NOT private_verify_admin_password(p_password) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF p_name IS NULL OR length(trim(p_name)) = 0 OR length(p_name) > 200 THEN
    RAISE EXCEPTION 'Invalid product name';
  END IF;
  INSERT INTO products (name, description, category, price, image_url, affiliate_url, featured, sort_order)
  VALUES (
    trim(p_name),
    p_description,
    COALESCE(NULLIF(trim(p_category), ''), 'General'),
    p_price,
    p_image_url,
    p_affiliate_url,
    COALESCE(p_featured, false),
    COALESCE(p_sort_order, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM products))
  )
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION admin_create_blog_post(
  p_password text,
  p_title text,
  p_category text,
  p_excerpt text,
  p_body text,
  p_cover_image_url text,
  p_is_draft boolean
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_slug text;
  v_suffix integer := 0;
BEGIN
  IF NOT private_verify_admin_password(p_password) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF p_title IS NULL OR length(trim(p_title)) = 0 OR length(p_title) > 200 THEN
    RAISE EXCEPTION 'Invalid title';
  END IF;
  IF p_body IS NULL OR length(trim(p_body)) = 0 THEN
    RAISE EXCEPTION 'Invalid body';
  END IF;
  v_slug := trim(both '-' from lower(regexp_replace(trim(p_title), '[^a-zA-Z0-9]+', '-', 'g')));
  IF v_slug = '' THEN
    RAISE EXCEPTION 'Invalid title';
  END IF;
  WHILE EXISTS (SELECT 1 FROM blog_posts WHERE slug = v_slug || CASE WHEN v_suffix > 0 THEN '-' || v_suffix ELSE '' END) LOOP
    v_suffix := v_suffix + 1;
  END LOOP;
  v_slug := v_slug || CASE WHEN v_suffix > 0 THEN '-' || v_suffix ELSE '' END;
  INSERT INTO blog_posts (title, slug, category, excerpt, body, cover_image_url, is_draft)
  VALUES (
    trim(p_title),
    v_slug,
    COALESCE(NULLIF(trim(p_category), ''), 'General'),
    p_excerpt,
    p_body,
    p_cover_image_url,
    COALESCE(p_is_draft, false)
  )
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION admin_create_activity(
  p_password text,
  p_title text,
  p_activity_type text,
  p_location text,
  p_park_reference text,
  p_activity_date date,
  p_description text,
  p_contacts_made integer,
  p_image_url text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF NOT private_verify_admin_password(p_password) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF p_title IS NULL OR length(trim(p_title)) = 0 OR length(p_title) > 200 THEN
    RAISE EXCEPTION 'Invalid title';
  END IF;
  IF p_activity_type NOT IN ('POTA', 'SOTA', 'Other') THEN
    RAISE EXCEPTION 'Invalid activity type';
  END IF;
  IF p_contacts_made IS NOT NULL AND (p_contacts_made < 0 OR p_contacts_made > 10000) THEN
    RAISE EXCEPTION 'Invalid contact count';
  END IF;
  INSERT INTO activities (title, activity_type, location, park_reference, activity_date, description, contacts_made, image_url)
  VALUES (
    trim(p_title),
    p_activity_type,
    p_location,
    p_park_reference,
    p_activity_date,
    p_description,
    p_contacts_made,
    p_image_url
  )
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION admin_delete_row(
  p_password text,
  p_table text,
  p_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT private_verify_admin_password(p_password) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  CASE p_table
    WHEN 'products' THEN DELETE FROM products WHERE id = p_id;
    WHEN 'blog_posts' THEN DELETE FROM blog_posts WHERE id = p_id;
    WHEN 'activities' THEN DELETE FROM activities WHERE id = p_id;
    ELSE RAISE EXCEPTION 'Invalid table';
  END CASE;
END;
$$;

GRANT EXECUTE ON FUNCTION admin_create_product(text, text, text, text, text, text, boolean, text, integer) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_create_blog_post(text, text, text, text, text, text, boolean) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_create_activity(text, text, text, text, text, date, text, integer, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_delete_row(text, text, uuid) TO anon, authenticated;