-- Itinerary categories (admin-managed): name + default + hover icon URLs for landing tabs.
-- Requires public.is_admin() from setup_collaboration_submissions.sql (or equivalent).

CREATE TABLE IF NOT EXISTS public.itinerary_categories (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  icon_url text NOT NULL,
  icon_hover_url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT itinerary_categories_name_unique UNIQUE (name)
);

CREATE INDEX IF NOT EXISTS itinerary_categories_sort_order_idx
  ON public.itinerary_categories (sort_order ASC, name ASC);

ALTER TABLE public.itinerary_categories ENABLE ROW LEVEL SECURITY;

-- Public read (landing page + itinerary forms use anon key)
DROP POLICY IF EXISTS "itinerary_categories_select_public" ON public.itinerary_categories;
CREATE POLICY "itinerary_categories_select_public"
  ON public.itinerary_categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Admin-only writes
DROP POLICY IF EXISTS "itinerary_categories_insert_admin" ON public.itinerary_categories;
CREATE POLICY "itinerary_categories_insert_admin"
  ON public.itinerary_categories
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "itinerary_categories_update_admin" ON public.itinerary_categories;
CREATE POLICY "itinerary_categories_update_admin"
  ON public.itinerary_categories
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "itinerary_categories_delete_admin" ON public.itinerary_categories;
CREATE POLICY "itinerary_categories_delete_admin"
  ON public.itinerary_categories
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

COMMENT ON TABLE public.itinerary_categories IS 'Admin-defined itinerary category tabs; icon_url = default, icon_hover_url = hover/active state.';
