import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const sql = readFileSync(new URL("../../drizzle/migrations/0008_restrict_selected_public_content_reads.sql", import.meta.url), "utf8");

for (const [table, policy] of [["konten_website", "Everyone can view website content"], ["produk", "Everyone can view products"]]) {
  test(`${table}: public reads require active content`, () => {
    expect(sql).toContain(`ALTER POLICY "${policy}" ON public.${table} TO anon, authenticated USING (aktif IS TRUE)`);
  });
}

test("company profile readers can only reach the newest profile", () => {
  expect(sql).toContain('ALTER POLICY "Everyone can view company profile" ON public.profil_perusahaan TO authenticated USING (id = (SELECT public.latest_company_profile_id()))');
  expect(sql).toMatch(/SELECT id FROM public\.profil_perusahaan\s+ORDER BY updated_at DESC, id DESC\s+LIMIT 1/);
  expect(sql).toContain("RETURNS uuid");
  expect(sql).toContain("SET search_path = public");
  expect(sql).toContain("REVOKE ALL ON FUNCTION public.latest_company_profile_id() FROM PUBLIC, anon");
  expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.latest_company_profile_id() TO authenticated, service_role");
});

test("product administration remains authenticated and role restricted", () => {
  expect(sql).toContain('ALTER POLICY "Admins can manage products" ON public.produk TO authenticated;');
});