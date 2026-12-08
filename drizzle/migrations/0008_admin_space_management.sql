ALTER TABLE public.pharmacies ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE public.duty_rotations ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'reguliere';
ALTER TABLE public.duty_rotations ADD CONSTRAINT duty_rotations_kind_check CHECK (kind IN ('reguliere','exceptionnelle'));

CREATE TABLE public.pharmacy_duty_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pharmacy_id uuid NOT NULL REFERENCES public.pharmacies(id) ON DELETE CASCADE,
  weekday smallint NOT NULL CHECK (weekday BETWEEN 1 AND 7),
  start_time time NOT NULL,
  end_time time NOT NULL,
  note text,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pharmacy_duty_schedules TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.pharmacy_duty_schedules TO authenticated;
GRANT ALL ON public.pharmacy_duty_schedules TO service_role;
ALTER TABLE public.pharmacy_duty_schedules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public duty schedules" ON public.pharmacy_duty_schedules FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert schedules" ON public.pharmacy_duty_schedules FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update schedules" ON public.pharmacy_duty_schedules FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete schedules" ON public.pharmacy_duty_schedules FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.support_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL CHECK (category IN ('ajout','signalement','modification','assistance')),
  request_type text NOT NULL CHECK (char_length(request_type) BETWEEN 1 AND 80),
  requester_name text NOT NULL CHECK (char_length(btrim(requester_name)) BETWEEN 1 AND 100),
  contact text CHECK (contact IS NULL OR char_length(contact) <= 255),
  description text NOT NULL CHECK (char_length(btrim(description)) BETWEEN 5 AND 2000),
  pharmacy_id uuid REFERENCES public.pharmacies(id) ON DELETE SET NULL,
  proposed jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','accepted','rejected')),
  admin_note text,
  handled_by uuid,
  handled_at timestamptz,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.support_requests TO anon, authenticated;
GRANT SELECT, UPDATE ON public.support_requests TO authenticated;
GRANT ALL ON public.support_requests TO service_role;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone submits a request" ON public.support_requests FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');
CREATE POLICY "Admins read requests" ON public.support_requests FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins handle requests" ON public.support_requests FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.prepare_support_request() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.user_id := auth.uid(); NEW.status := 'pending'; NEW.admin_note := NULL; NEW.handled_by := NULL; NEW.handled_at := NULL; NEW.created_at := now();
  ELSE
    NEW.category := OLD.category; NEW.request_type := OLD.request_type; NEW.requester_name := OLD.requester_name; NEW.contact := OLD.contact;
    NEW.description := OLD.description; NEW.pharmacy_id := OLD.pharmacy_id; NEW.proposed := OLD.proposed; NEW.user_id := OLD.user_id; NEW.created_at := OLD.created_at;
    NEW.handled_by := auth.uid(); NEW.handled_at := now();
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER support_requests_prepare BEFORE INSERT OR UPDATE ON public.support_requests FOR EACH ROW EXECUTE FUNCTION public.prepare_support_request();

CREATE OR REPLACE FUNCTION public.admin_save_directory(p_id uuid, p_data jsonb)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE result_id uuid; BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès réservé aux administrateurs'; END IF;
IF NULLIF(btrim(p_data->>'name'),'') IS NULL THEN RAISE EXCEPTION 'Nom requis'; END IF;
IF NULLIF(btrim(p_data->>'address'),'') IS NULL OR NULLIF(btrim(p_data->>'phone'),'') IS NULL OR NULLIF(btrim(p_data->>'habitual_hours'),'') IS NULL THEN RAISE EXCEPTION 'Adresse, téléphone et horaires habituels requis'; END IF;
IF p_data->>'phone' !~ '^\+221[0-9]{9}$' THEN RAISE EXCEPTION 'Numéro Sénégal attendu'; END IF;
IF p_data->>'lat' IS NULL OR p_data->>'lng' IS NULL OR (p_data->>'lat')::double precision NOT BETWEEN 12 AND 17 OR (p_data->>'lng')::double precision NOT BETWEEN -18 AND -11 THEN RAISE EXCEPTION 'Coordonnées GPS au Sénégal requises'; END IF;
IF p_data->>'validation_status' NOT IN ('unverified','source_checked','validated') THEN RAISE EXCEPTION 'Statut invalide'; END IF;
IF p_data->>'validation_status' IN ('source_checked','validated') AND NULLIF(btrim(p_data->>'information_source'),'') IS NULL THEN RAISE EXCEPTION 'Source requise'; END IF;
IF (p_id IS NULL OR p_id='00000000-0000-0000-0000-000000000000'::uuid) AND EXISTS(SELECT 1 FROM public.pharmacies WHERE lower(btrim(name))=lower(btrim(p_data->>'name')) AND lower(COALESCE(city,''))=lower(COALESCE(p_data->>'city',''))) THEN RAISE EXCEPTION 'Pharmacie déjà enregistrée'; END IF;
IF (p_id IS NULL OR p_id='00000000-0000-0000-0000-000000000000'::uuid) THEN INSERT INTO public.pharmacies(name,lat,lng,source) VALUES(btrim(p_data->>'name'),(p_data->>'lat')::double precision,(p_data->>'lng')::double precision,'user_directory') RETURNING id INTO result_id; ELSE result_id=p_id; END IF;
UPDATE public.pharmacies SET name=btrim(p_data->>'name'),address=NULLIF(btrim(p_data->>'address'),''),city=NULLIF(btrim(p_data->>'city'),''),locality=NULLIF(btrim(p_data->>'locality'),''),commune=NULLIF(btrim(p_data->>'commune'),''),region=NULLIF(btrim(p_data->>'region'),''),department=NULLIF(btrim(p_data->>'department'),''),phone=NULLIF(btrim(p_data->>'phone'),''),habitual_hours=NULLIF(btrim(p_data->>'habitual_hours'),''),information_source=NULLIF(btrim(p_data->>'information_source'),''),validation_status=p_data->>'validation_status',checked_at=CASE WHEN p_data->>'validation_status' IN ('source_checked','validated') THEN now() ELSE NULL END,lat=(p_data->>'lat')::double precision,lng=(p_data->>'lng')::double precision,is_active=COALESCE((p_data->>'is_active')::boolean,is_active) WHERE id=result_id;
IF NOT FOUND THEN RAISE EXCEPTION 'Pharmacie introuvable'; END IF; RETURN result_id; END $function$;

CREATE OR REPLACE FUNCTION public.admin_delete_pharmacy(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès réservé aux administrateurs'; END IF;
  DELETE FROM public.pharmacy_stock WHERE pharmacy_id=p_id;
  DELETE FROM public.pharmacy_demo_stock WHERE pharmacy_id=p_id;
  DELETE FROM public.duty_rotations WHERE pharmacy_id=p_id;
  UPDATE public.pharmacy_directory_candidates SET pharmacy_id=NULL WHERE pharmacy_id=p_id;
  UPDATE public.pharmacy_requests SET pharmacy_id=NULL WHERE pharmacy_id=p_id;
  DELETE FROM public.pharmacies WHERE id=p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pharmacie introuvable'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.admin_save_duty(p_id uuid, p_pharmacy_id uuid, p_starts_at timestamptz, p_ends_at timestamptz, p_duty_hours text, p_source text, p_status text, p_kind text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE result_id uuid; BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès réservé aux administrateurs'; END IF;
  IF p_starts_at IS NULL OR p_ends_at IS NULL OR p_ends_at<=p_starts_at OR NULLIF(btrim(p_source),'') IS NULL OR p_status NOT IN ('source_checked','validated','cancelled') OR p_kind NOT IN ('reguliere','exceptionnelle') THEN RAISE EXCEPTION 'Source, type et période valides requis'; END IF;
  IF p_id IS NULL OR p_id='00000000-0000-0000-0000-000000000000'::uuid THEN
    INSERT INTO public.duty_rotations(evidence_key,pharmacy_id,starts_at,ends_at,duty_hours,source,checked_at,validation_status,kind) VALUES('admin:'||gen_random_uuid(),p_pharmacy_id,p_starts_at,p_ends_at,NULLIF(btrim(p_duty_hours),''),btrim(p_source),now(),p_status,p_kind) RETURNING id INTO result_id;
  ELSE
    UPDATE public.duty_rotations SET pharmacy_id=p_pharmacy_id,starts_at=p_starts_at,ends_at=p_ends_at,duty_hours=NULLIF(btrim(p_duty_hours),''),source=btrim(p_source),checked_at=now(),validation_status=p_status,kind=p_kind WHERE id=p_id RETURNING id INTO result_id;
    IF result_id IS NULL THEN RAISE EXCEPTION 'Rotation introuvable'; END IF;
  END IF;
  RETURN result_id;
END $$;

CREATE OR REPLACE FUNCTION public.admin_delete_duty(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès réservé aux administrateurs'; END IF;
  DELETE FROM public.duty_rotations WHERE id=p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Rotation introuvable'; END IF;
END $$;

REVOKE EXECUTE ON FUNCTION public.admin_delete_pharmacy(uuid), public.admin_save_duty(uuid,uuid,timestamptz,timestamptz,text,text,text,text), public.admin_delete_duty(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_pharmacy(uuid), public.admin_save_duty(uuid,uuid,timestamptz,timestamptz,text,text,text,text), public.admin_delete_duty(uuid) TO authenticated;