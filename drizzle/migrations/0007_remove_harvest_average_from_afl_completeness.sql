CREATE OR REPLACE FUNCTION public.refresh_afl_master(_petani_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  f public.petani%ROWTYPE;
  v_lahan jsonb; v_n int; v_ktp bool; v_pel bool; v_rumah bool;
  v_miss text[] := '{}'; v_total int := 8; r record; i int := 0;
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
END $function$;

SELECT public.refresh_afl_master(id) FROM public.petani;