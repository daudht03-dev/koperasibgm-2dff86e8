ALTER POLICY "Everyone can view website content" ON public.konten_website TO anon, authenticated USING (aktif IS TRUE);
ALTER POLICY "Everyone can view products" ON public.produk TO anon, authenticated USING (aktif IS TRUE);
ALTER POLICY "Admins can manage products" ON public.produk TO authenticated;

CREATE OR REPLACE FUNCTION public.latest_company_profile_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.profil_perusahaan
  ORDER BY updated_at DESC, id DESC
  LIMIT 1
$$;
REVOKE ALL ON FUNCTION public.latest_company_profile_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.latest_company_profile_id() TO authenticated, service_role;
COMMENT ON FUNCTION public.latest_company_profile_id() IS 'Returns only the latest company profile identifier for nonrecursive read-policy evaluation; never returns profile fields.';
ALTER POLICY "Everyone can view company profile" ON public.profil_perusahaan TO authenticated USING (id = (SELECT public.latest_company_profile_id()));