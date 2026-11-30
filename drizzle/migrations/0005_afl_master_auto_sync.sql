CREATE TABLE public.afl_master (
  petani_id uuid PRIMARY KEY REFERENCES public.petani(id) ON DELETE CASCADE,
  kode_petani text NOT NULL,
  nama text NOT NULL,
  alamat text,
  alamat_rumah text,
  is_organic boolean,
  regulasi text,
  estimasi_panen_kg numeric,
  jumlah_pohon_dideres integer,
  rata_rata_panen numeric,
  koordinat_lat numeric,
  koordinat_lng numeric,
  jumlah_lahan integer NOT NULL DEFAULT 0,
  lahan jsonb NOT NULL DEFAULT '[]'::jsonb,
  ada_foto_ktp boolean NOT NULL DEFAULT false,
  ada_foto_pelatihan boolean NOT NULL DEFAULT false,
  ada_foto_rumah boolean NOT NULL DEFAULT false,
  kekurangan text[] NOT NULL DEFAULT '{}',
  skor integer NOT NULL DEFAULT 0,
  siap_afl boolean NOT NULL DEFAULT false,
  synced_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.afl_master TO authenticated;
GRANT ALL ON public.afl_master TO service_role;
ALTER TABLE public.afl_master ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authorized staff can view AFL master" ON public.afl_master FOR SELECT TO authenticated
USING (public.has_any_role(auth.uid(), ARRAY['admin','developer','staf_lapang','pengawas','auditor']::app_role[]));

CREATE OR REPLACE FUNCTION public.refresh_afl_master(_petani_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  f public.petani%ROWTYPE;
  v_lahan jsonb; v_n int; v_ktp bool; v_pel bool; v_rumah bool;
  v_miss text[] := '{}'; v_total int := 9; r record; i int := 0;
BEGIN
  IF _petani_id IS NULL THEN RETURN; END IF;
  SELECT * INTO f FROM public.petani WHERE id = _petani_id;
  IF NOT FOUND THEN DELETE FROM public.afl_master WHERE petani_id = _petani_id; RETURN; END IF;
  SELECT EXISTS(SELECT 1 FROM foto_lahan WHERE petani_id=f.id AND tipe='ktp'),
         EXISTS(SELECT 1 FROM foto_lahan WHERE petani_id=f.id AND tipe='pelatihan'),
         EXISTS(SELECT 1 FROM foto_lahan WHERE petani_id=f.id AND tipe='rumah')
    INTO v_ktp, v_pel, v_rumah;
  IF coalesce(trim(f.alamat),'')='' THEN v_miss := array_append(v_miss, 'Alamat'::text); END IF;
  IF f.estimasi_panen_kg IS NULL THEN v_miss := array_append(v_miss, 'Estimasi hasil panen (kg)'::text); END IF;
  IF f.jumlah_pohon_dideres IS NULL THEN v_miss := array_append(v_miss, 'Jumlah pohon dideres'::text); END IF;
  IF f.koordinat_lat IS NULL OR f.koordinat_lng IS NULL THEN v_miss := array_append(v_miss, 'Koordinat rumah'::text); END IF;
  IF f.rata_rata_panen IS NULL THEN v_miss := array_append(v_miss, 'Rata-rata panen'::text); END IF;
  IF NOT v_ktp THEN v_miss := array_append(v_miss, 'Foto KTP'::text); END IF;
  IF NOT v_pel THEN v_miss := array_append(v_miss, 'Foto pelatihan'::text); END IF;
  IF NOT v_rumah THEN v_miss := array_append(v_miss, 'Foto rumah'::text); END IF;
  v_lahan := '[]'::jsonb;
  FOR r IN SELECT l.*, EXISTS(SELECT 1 FROM foto_lahan p WHERE p.lahan_id=l.id AND p.tipe='lahan') AS ada_foto
           FROM lahan l WHERE l.petani_id=f.id ORDER BY l.nama_lahan COLLATE "C" LOOP
    i := i + 1; v_total := v_total + 6;
    v_lahan := v_lahan || jsonb_build_array(jsonb_build_object('id',r.id,'nama_lahan',r.nama_lahan,'luas',r.luas,
      'nama_pemilik_lahan',r.nama_pemilik_lahan,'jumlah_pohon_kelapa',r.jumlah_pohon_kelapa,
      'jumlah_pohon_dideres',r.jumlah_pohon_dideres,'estimasi_panen_kg',r.estimasi_panen_kg,
      'koordinat',r.koordinat,'is_organic',coalesce(r.is_organic,f.is_organic),'ada_foto',r.ada_foto));
    IF coalesce(trim(r.nama_pemilik_lahan),'')='' THEN v_miss := array_append(v_miss, format('Nama pemilik lahan ke-%s (%s)',i,r.nama_lahan)); END IF;
    IF r.jumlah_pohon_kelapa IS NULL THEN v_miss := array_append(v_miss, format('Jumlah pohon kelapa lahan ke-%s (%s)',i,r.nama_lahan)); END IF;
    IF r.jumlah_pohon_dideres IS NULL THEN v_miss := array_append(v_miss, format('Jumlah pohon dideres lahan ke-%s (%s)',i,r.nama_lahan)); END IF;
    IF r.estimasi_panen_kg IS NULL THEN v_miss := array_append(v_miss, format('Estimasi hasil panen lahan ke-%s (%s)',i,r.nama_lahan)); END IF;
    IF NOT r.ada_foto THEN v_miss := array_append(v_miss, format('Foto lahan ke-%s (%s)',i,r.nama_lahan)); END IF;
    IF coalesce(trim(r.koordinat),'')='' THEN v_miss := array_append(v_miss, format('Koordinat lahan ke-%s (%s)',i,r.nama_lahan)); END IF;
  END LOOP;
  v_n := i;
  IF v_n = 0 THEN v_miss := array_append(v_miss, 'Data lahan'::text); END IF;
  INSERT INTO afl_master AS m (petani_id,kode_petani,nama,alamat,alamat_rumah,is_organic,regulasi,estimasi_panen_kg,
    jumlah_pohon_dideres,rata_rata_panen,koordinat_lat,koordinat_lng,jumlah_lahan,lahan,ada_foto_ktp,ada_foto_pelatihan,
    ada_foto_rumah,kekurangan,skor,siap_afl,synced_at)
  VALUES (f.id,f.kode_petani,f.nama,f.alamat,f.alamat_rumah,f.is_organic,f.regulasi,f.estimasi_panen_kg,
    f.jumlah_pohon_dideres,f.rata_rata_panen,f.koordinat_lat,f.koordinat_lng,v_n,v_lahan,v_ktp,v_pel,v_rumah,
    v_miss, round(100.0*(v_total-cardinality(v_miss))/v_total)::int, cardinality(v_miss)=0, now())
  ON CONFLICT (petani_id) DO UPDATE SET kode_petani=EXCLUDED.kode_petani,nama=EXCLUDED.nama,alamat=EXCLUDED.alamat,
    alamat_rumah=EXCLUDED.alamat_rumah,is_organic=EXCLUDED.is_organic,regulasi=EXCLUDED.regulasi,
    estimasi_panen_kg=EXCLUDED.estimasi_panen_kg,jumlah_pohon_dideres=EXCLUDED.jumlah_pohon_dideres,
    rata_rata_panen=EXCLUDED.rata_rata_panen,koordinat_lat=EXCLUDED.koordinat_lat,koordinat_lng=EXCLUDED.koordinat_lng,
    jumlah_lahan=EXCLUDED.jumlah_lahan,lahan=EXCLUDED.lahan,ada_foto_ktp=EXCLUDED.ada_foto_ktp,
    ada_foto_pelatihan=EXCLUDED.ada_foto_pelatihan,ada_foto_rumah=EXCLUDED.ada_foto_rumah,kekurangan=EXCLUDED.kekurangan,
    skor=EXCLUDED.skor,siap_afl=EXCLUDED.siap_afl,synced_at=now();
END $$;
REVOKE EXECUTE ON FUNCTION public.refresh_afl_master(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.trg_afl_sync()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF TG_TABLE_NAME = 'petani' THEN
    PERFORM refresh_afl_master(NEW.id);
  ELSE
    IF TG_OP <> 'INSERT' THEN PERFORM refresh_afl_master(OLD.petani_id); END IF;
    IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND NEW.petani_id IS DISTINCT FROM OLD.petani_id) THEN
      PERFORM refresh_afl_master(NEW.petani_id);
    END IF;
    IF TG_TABLE_NAME = 'foto_lahan' THEN
      IF TG_OP <> 'INSERT' AND OLD.lahan_id IS NOT NULL THEN PERFORM refresh_afl_master((SELECT petani_id FROM lahan WHERE id=OLD.lahan_id)); END IF;
      IF TG_OP <> 'DELETE' AND NEW.lahan_id IS NOT NULL THEN PERFORM refresh_afl_master((SELECT petani_id FROM lahan WHERE id=NEW.lahan_id)); END IF;
    END IF;
  END IF;
  RETURN NULL;
END $$;

CREATE TRIGGER trg_afl_sync_petani AFTER INSERT OR UPDATE ON public.petani FOR EACH ROW EXECUTE FUNCTION public.trg_afl_sync();
CREATE TRIGGER trg_afl_sync_lahan AFTER INSERT OR UPDATE OR DELETE ON public.lahan FOR EACH ROW EXECUTE FUNCTION public.trg_afl_sync();
CREATE TRIGGER trg_afl_sync_foto AFTER INSERT OR UPDATE OR DELETE ON public.foto_lahan FOR EACH ROW EXECUTE FUNCTION public.trg_afl_sync();

SELECT public.refresh_afl_master(id) FROM public.petani;