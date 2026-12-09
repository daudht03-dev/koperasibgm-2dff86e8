ALTER TABLE public.petani
  ADD COLUMN created_by uuid,
  ADD COLUMN created_by_email text,
  ADD COLUMN updated_by uuid,
  ADD COLUMN updated_by_email text;

ALTER TABLE public.lahan
  ADD COLUMN created_by uuid,
  ADD COLUMN created_by_email text,
  ADD COLUMN updated_by uuid,
  ADD COLUMN updated_by_email text;

ALTER TABLE public.foto_lahan
  ADD COLUMN created_by_email text,
  ADD COLUMN updated_by uuid,
  ADD COLUMN updated_by_email text;

COMMENT ON COLUMN public.petani.created_by_email IS 'Email akun yang pertama kali memasukkan data; diisi otomatis oleh trigger.';
COMMENT ON COLUMN public.petani.updated_by_email IS 'Email akun yang terakhir mengubah data; diisi otomatis oleh trigger.';
COMMENT ON COLUMN public.lahan.created_by_email IS 'Email akun yang pertama kali memasukkan data; diisi otomatis oleh trigger.';
COMMENT ON COLUMN public.lahan.updated_by_email IS 'Email akun yang terakhir mengubah data; diisi otomatis oleh trigger.';
COMMENT ON COLUMN public.foto_lahan.created_by_email IS 'Email akun yang pertama kali mengunggah foto/dokumen; diisi otomatis oleh trigger.';
COMMENT ON COLUMN public.foto_lahan.updated_by_email IS 'Email akun yang terakhir mengubah foto/dokumen; diisi otomatis oleh trigger.';

CREATE OR REPLACE FUNCTION public.set_data_input_audit()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    IF TG_OP = 'INSERT' THEN
      NEW.created_by := auth.uid();
      NEW.created_by_email := NULLIF(auth.jwt() ->> 'email', '');
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.updated_by := auth.uid();
      NEW.updated_by_email := NULLIF(auth.jwt() ->> 'email', '');
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_petani_input_audit
BEFORE INSERT OR UPDATE ON public.petani
FOR EACH ROW EXECUTE FUNCTION public.set_data_input_audit();

CREATE TRIGGER trg_lahan_input_audit
BEFORE INSERT OR UPDATE ON public.lahan
FOR EACH ROW EXECUTE FUNCTION public.set_data_input_audit();

CREATE TRIGGER trg_foto_lahan_input_audit
BEFORE INSERT OR UPDATE ON public.foto_lahan
FOR EACH ROW EXECUTE FUNCTION public.set_data_input_audit();