CREATE TABLE public.clinics (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.clinic_pharmacies (clinic_id uuid NOT NULL REFERENCES public.clinics(id), pharmacy_id uuid NOT NULL REFERENCES public.pharmacies(id), PRIMARY KEY(clinic_id,pharmacy_id));
CREATE INDEX clinic_pharmacies_pharmacy_idx ON public.clinic_pharmacies(pharmacy_id);
CREATE TABLE public.clinic_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), clinic_id uuid NOT NULL REFERENCES public.clinics(id), user_id uuid NOT NULL, display_name text NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(clinic_id,user_id));
CREATE INDEX clinic_members_user_idx ON public.clinic_members(user_id,created_at DESC);
CREATE TABLE public.clinic_shifts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), clinic_id uuid NOT NULL REFERENCES public.clinics(id), member_id uuid NOT NULL REFERENCES public.clinic_members(id), starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX clinic_shifts_clinic_date_idx ON public.clinic_shifts(clinic_id,starts_at,id);
CREATE INDEX clinic_shifts_member_idx ON public.clinic_shifts(member_id,starts_at);
CREATE TABLE public.clinic_shift_swaps (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), clinic_id uuid NOT NULL REFERENCES public.clinics(id), offered_shift_id uuid NOT NULL REFERENCES public.clinic_shifts(id), requested_shift_id uuid NOT NULL REFERENCES public.clinic_shifts(id), initiator_id uuid NOT NULL REFERENCES public.clinic_members(id), recipient_id uuid NOT NULL REFERENCES public.clinic_members(id), status text NOT NULL DEFAULT 'awaiting_acceptance' CHECK(status IN ('awaiting_acceptance','awaiting_admin','approved','rejected','cancelled')), initiator_accepted_at timestamptz NOT NULL DEFAULT now(), recipient_accepted_at timestamptz, reviewed_by uuid, reviewed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX clinic_swaps_clinic_idx ON public.clinic_shift_swaps(clinic_id,created_at DESC,id);
CREATE INDEX clinic_swaps_offered_idx ON public.clinic_shift_swaps(offered_shift_id);
CREATE INDEX clinic_swaps_requested_idx ON public.clinic_shift_swaps(requested_shift_id);
CREATE INDEX clinic_swaps_initiator_idx ON public.clinic_shift_swaps(initiator_id);
CREATE INDEX clinic_swaps_recipient_idx ON public.clinic_shift_swaps(recipient_id);
CREATE TABLE public.pharmacy_notifications (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), pharmacy_id uuid NOT NULL REFERENCES public.pharmacies(id), swap_id uuid NOT NULL REFERENCES public.clinic_shift_swaps(id), message text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), read_at timestamptz, UNIQUE(pharmacy_id,swap_id));
CREATE INDEX pharmacy_notifications_pharmacy_idx ON public.pharmacy_notifications(pharmacy_id,created_at DESC,id);
CREATE INDEX pharmacy_notifications_swap_idx ON public.pharmacy_notifications(swap_id);
GRANT SELECT ON public.clinics,public.clinic_pharmacies,public.clinic_members,public.clinic_shifts,public.clinic_shift_swaps,public.pharmacy_notifications TO authenticated;
GRANT ALL ON public.clinics,public.clinic_pharmacies,public.clinic_members,public.clinic_shifts,public.clinic_shift_swaps,public.pharmacy_notifications TO service_role;
ALTER TABLE public.clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinic_pharmacies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinic_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinic_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinic_shift_swaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacy_notifications ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.my_clinic_ids() RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT clinic_id FROM public.clinic_members WHERE user_id=(select auth.uid()) AND status='approved' $$;
REVOKE ALL ON FUNCTION public.my_clinic_ids() FROM public,anon;
GRANT EXECUTE ON FUNCTION public.my_clinic_ids() TO authenticated,service_role;
CREATE POLICY "Signed in clinic directory" ON public.clinics FOR SELECT TO authenticated USING(true);
CREATE POLICY "Clinic pharmacy links" ON public.clinic_pharmacies FOR SELECT TO authenticated USING(clinic_id IN (select public.my_clinic_ids()) OR (select public.has_role((select auth.uid()),'admin')) OR pharmacy_id IN (SELECT id FROM public.pharmacies WHERE owner_id=(select auth.uid())));
CREATE POLICY "Own membership and approved colleagues" ON public.clinic_members FOR SELECT TO authenticated USING(user_id=(select auth.uid()) OR (status='approved' AND clinic_id IN (select public.my_clinic_ids())) OR (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "Clinic shift access" ON public.clinic_shifts FOR SELECT TO authenticated USING(clinic_id IN (select public.my_clinic_ids()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "Clinic swap access" ON public.clinic_shift_swaps FOR SELECT TO authenticated USING(clinic_id IN (select public.my_clinic_ids()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "Private pharmacy notices" ON public.pharmacy_notifications FOR SELECT TO authenticated USING(pharmacy_id IN (SELECT id FROM public.pharmacies WHERE owner_id=(select auth.uid())) OR (select public.has_role((select auth.uid()),'admin')));
CREATE FUNCTION public.admin_create_clinic(p_name text,p_pharmacy_ids uuid[]) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE v_id uuid; BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
IF length(trim(p_name)) NOT BETWEEN 2 AND 150 THEN RAISE EXCEPTION 'Nom de clinique obligatoire (2 à 150 caractères)'; END IF;
INSERT INTO public.clinics(name) VALUES(trim(p_name)) RETURNING id INTO v_id;
INSERT INTO public.clinic_pharmacies SELECT v_id,x FROM (SELECT DISTINCT unnest(coalesce(p_pharmacy_ids,ARRAY[]::uuid[])) x) ids;
RETURN v_id; END $$;
CREATE FUNCTION public.request_clinic_membership(p_clinic_id uuid,p_name text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
IF length(trim(p_name)) NOT BETWEEN 2 AND 100 THEN RAISE EXCEPTION 'Nom obligatoire (2 à 100 caractères)'; END IF;
INSERT INTO public.clinic_members(clinic_id,user_id,display_name) VALUES(p_clinic_id,auth.uid(),trim(p_name)); END $$;
CREATE FUNCTION public.admin_review_clinic_member(p_id uuid,p_approve boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
UPDATE public.clinic_members SET status=CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END WHERE id=p_id AND status='pending';
IF NOT FOUND THEN RAISE EXCEPTION 'Demande déjà traitée ou absente'; END IF; END $$;
CREATE FUNCTION public.admin_create_clinic_shift(p_clinic_id uuid,p_member_id uuid,p_starts_at timestamptz,p_ends_at timestamptz) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE v_id uuid; BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended('clinic-shift-calendar',0));
IF p_starts_at IS NULL OR p_ends_at IS NULL OR p_starts_at<=now() OR p_ends_at<=p_starts_at OR p_ends_at-p_starts_at>interval '24 hours' THEN RAISE EXCEPTION 'La nuit doit être future et durer au maximum 24 heures'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.clinic_members WHERE id=p_member_id AND clinic_id=p_clinic_id AND status='approved') THEN RAISE EXCEPTION 'Membre validé de la clinique requis'; END IF;
IF EXISTS(SELECT 1 FROM public.clinic_shifts s JOIN public.clinic_members m ON m.id=s.member_id WHERE m.user_id=(SELECT user_id FROM public.clinic_members WHERE id=p_member_id) AND s.starts_at<p_ends_at AND s.ends_at>p_starts_at) THEN RAISE EXCEPTION 'Ce membre a déjà un service à cette heure'; END IF;
INSERT INTO public.clinic_shifts(clinic_id,member_id,starts_at,ends_at) VALUES(p_clinic_id,p_member_id,p_starts_at,p_ends_at) RETURNING id INTO v_id; RETURN v_id; END $$;
CREATE FUNCTION public.request_clinic_swap(p_offered_id uuid,p_requested_id uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE a public.clinic_shifts; b public.clinic_shifts; v_id uuid; BEGIN
PERFORM pg_advisory_xact_lock(hashtextextended('clinic-shift-calendar',0));
SELECT * INTO a FROM public.clinic_shifts WHERE id=p_offered_id; SELECT * INTO b FROM public.clinic_shifts WHERE id=p_requested_id;
IF a.id IS NULL OR b.id IS NULL OR a.clinic_id<>b.clinic_id OR a.id=b.id OR a.member_id=b.member_id OR a.starts_at<=now() OR b.starts_at<=now() THEN RAISE EXCEPTION 'Deux nuits futures de collègues de la même clinique sont requises'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.clinic_members WHERE id=a.member_id AND user_id=auth.uid() AND status='approved') OR NOT EXISTS(SELECT 1 FROM public.clinic_members WHERE id=b.member_id AND status='approved') THEN RAISE EXCEPTION 'Vous devez proposer votre propre nuit à un collègue validé'; END IF;
IF EXISTS(SELECT 1 FROM public.clinic_shift_swaps WHERE status IN ('awaiting_acceptance','awaiting_admin') AND (offered_shift_id IN (a.id,b.id) OR requested_shift_id IN (a.id,b.id))) THEN RAISE EXCEPTION 'Une de ces nuits est déjà proposée dans un échange'; END IF;
INSERT INTO public.clinic_shift_swaps(clinic_id,offered_shift_id,requested_shift_id,initiator_id,recipient_id) VALUES(a.clinic_id,a.id,b.id,a.member_id,b.member_id) RETURNING id INTO v_id; RETURN v_id; END $$;
CREATE FUNCTION public.respond_clinic_swap(p_id uuid,p_action text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE r public.clinic_shift_swaps; BEGIN
PERFORM pg_advisory_xact_lock(hashtextextended('clinic-shift-calendar',0)); SELECT * INTO r FROM public.clinic_shift_swaps WHERE id=p_id FOR UPDATE;
IF p_action='cancel' AND r.status IN ('awaiting_acceptance','awaiting_admin') AND EXISTS(SELECT 1 FROM public.clinic_members WHERE id=r.initiator_id AND user_id=auth.uid() AND status='approved') THEN UPDATE public.clinic_shift_swaps SET status='cancelled' WHERE id=p_id;
ELSIF p_action IN ('accept','reject') AND r.status='awaiting_acceptance' AND EXISTS(SELECT 1 FROM public.clinic_members WHERE id=r.recipient_id AND user_id=auth.uid() AND status='approved') THEN
IF EXISTS(SELECT 1 FROM public.clinic_shifts WHERE id IN(r.offered_shift_id,r.requested_shift_id) AND starts_at<=now()) THEN RAISE EXCEPTION 'Une nuit a déjà commencé'; END IF;
UPDATE public.clinic_shift_swaps SET status=CASE WHEN p_action='accept' THEN 'awaiting_admin' ELSE 'rejected' END,recipient_accepted_at=CASE WHEN p_action='accept' THEN now() ELSE NULL END WHERE id=p_id;
ELSE RAISE EXCEPTION 'Action non autorisée ou échange déjà traité'; END IF; END $$;
CREATE FUNCTION public.admin_review_clinic_swap(p_id uuid,p_approve boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE r public.clinic_shift_swaps; a public.clinic_shifts; b public.clinic_shifts; BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Accès administrateur requis'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended('clinic-shift-calendar',0)); SELECT * INTO r FROM public.clinic_shift_swaps WHERE id=p_id FOR UPDATE;
IF r.id IS NULL OR r.status<>'awaiting_admin' OR r.recipient_accepted_at IS NULL THEN RAISE EXCEPTION 'Les deux accords sont nécessaires avant validation'; END IF;
IF p_approve THEN
SELECT * INTO a FROM public.clinic_shifts WHERE id=r.offered_shift_id; SELECT * INTO b FROM public.clinic_shifts WHERE id=r.requested_shift_id;
IF a.member_id<>r.initiator_id OR b.member_id<>r.recipient_id OR a.starts_at<=now() OR b.starts_at<=now() OR NOT EXISTS(SELECT 1 FROM public.clinic_members WHERE id=r.initiator_id AND status='approved') OR NOT EXISTS(SELECT 1 FROM public.clinic_members WHERE id=r.recipient_id AND status='approved') THEN RAISE EXCEPTION 'Échange périmé ou affectations modifiées'; END IF;
IF EXISTS(SELECT 1 FROM public.clinic_shifts s JOIN public.clinic_members m ON m.id=s.member_id WHERE s.id NOT IN(a.id,b.id) AND ((m.user_id=(SELECT user_id FROM public.clinic_members WHERE id=a.member_id) AND s.starts_at<b.ends_at AND s.ends_at>b.starts_at) OR (m.user_id=(SELECT user_id FROM public.clinic_members WHERE id=b.member_id) AND s.starts_at<a.ends_at AND s.ends_at>a.starts_at))) THEN RAISE EXCEPTION 'Échange impossible : chevauchement de services'; END IF;
UPDATE public.clinic_shifts SET member_id=CASE WHEN id=a.id THEN b.member_id ELSE a.member_id END WHERE id IN(a.id,b.id);
INSERT INTO public.pharmacy_notifications(pharmacy_id,swap_id,message) SELECT cp.pharmacy_id,r.id,'Échange de nuits validé — '||c.name||' : '||to_char(a.starts_at AT TIME ZONE 'Africa/Dakar','DD/MM/YYYY HH24:MI')||' → '||to_char(a.ends_at AT TIME ZONE 'Africa/Dakar','DD/MM/YYYY HH24:MI')||' et '||to_char(b.starts_at AT TIME ZONE 'Africa/Dakar','DD/MM/YYYY HH24:MI')||' → '||to_char(b.ends_at AT TIME ZONE 'Africa/Dakar','DD/MM/YYYY HH24:MI')||'. Planning interne uniquement ; les gardes publiques ne changent pas.' FROM public.clinic_pharmacies cp JOIN public.clinics c ON c.id=cp.clinic_id WHERE cp.clinic_id=r.clinic_id;
END IF;
UPDATE public.clinic_shift_swaps SET status=CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END,reviewed_by=auth.uid(),reviewed_at=now() WHERE id=p_id; END $$;
CREATE FUNCTION public.read_pharmacy_notification(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN UPDATE public.pharmacy_notifications SET read_at=coalesce(read_at,now()) WHERE id=p_id AND pharmacy_id IN(SELECT id FROM public.pharmacies WHERE owner_id=auth.uid()); IF NOT FOUND THEN RAISE EXCEPTION 'Notification inaccessible'; END IF; END $$;
REVOKE ALL ON FUNCTION public.admin_create_clinic(text,uuid[]),public.request_clinic_membership(uuid,text),public.admin_review_clinic_member(uuid,boolean),public.admin_create_clinic_shift(uuid,uuid,timestamptz,timestamptz),public.request_clinic_swap(uuid,uuid),public.respond_clinic_swap(uuid,text),public.admin_review_clinic_swap(uuid,boolean),public.read_pharmacy_notification(uuid) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.admin_create_clinic(text,uuid[]),public.request_clinic_membership(uuid,text),public.admin_review_clinic_member(uuid,boolean),public.admin_create_clinic_shift(uuid,uuid,timestamptz,timestamptz),public.request_clinic_swap(uuid,uuid),public.respond_clinic_swap(uuid,text),public.admin_review_clinic_swap(uuid,boolean),public.read_pharmacy_notification(uuid) TO authenticated,service_role;