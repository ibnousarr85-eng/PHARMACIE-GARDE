DO $migration$
DECLARE definition text;
BEGIN
  SELECT pg_get_functiondef('public.admin_save_directory(uuid,jsonb)'::regprocedure) INTO definition;
  IF position('Nom requis' IN definition)=0 THEN RAISE EXCEPTION 'Validation existante introuvable'; END IF;
  definition := replace(definition, 'IF NULLIF(btrim(p_data->>''name''),'''') IS NULL THEN RAISE EXCEPTION ''Nom requis''; END IF;', 'IF NULLIF(btrim(p_data->>''name''),'''') IS NULL THEN RAISE EXCEPTION ''Nom requis''; END IF;
IF NULLIF(btrim(p_data->>''region''),'''') IS NULL OR NULLIF(btrim(p_data->>''department''),'''') IS NULL OR COALESCE(NULLIF(btrim(p_data->>''commune''),''''),NULLIF(btrim(p_data->>''city''),'''')) IS NULL THEN RAISE EXCEPTION ''Région, département et commune ou ville requis''; END IF;
IF COALESCE(p_data->>''habitual_hours'','''') !~* ''(24[[:space:]]*h[[:space:]]*/[[:space:]]*24|24/7|[0-9]{1,2}[[:space:]]*(h|:)[0-9]{0,2}[[:space:]]*[-–à][[:space:]]*[0-9]{1,2}[[:space:]]*(h|:))'' THEN RAISE EXCEPTION ''Horaires valides requis, par exemple 8h-23h''; END IF;
IF EXISTS (SELECT 1 FROM regexp_matches(p_data->>''habitual_hours'', ''([0-9]{1,2})[[:space:]]*(?:h|:)[[:space:]]*([0-9]{2})?'',''gi'') m WHERE m[1]::integer > 24 OR COALESCE(m[2],''0'')::integer>59 OR (m[1]::integer=24 AND COALESCE(m[2],''0'')::integer<>0)) THEN RAISE EXCEPTION ''Heure invalide''; END IF;');
  EXECUTE definition;
END
$migration$;
REVOKE EXECUTE ON FUNCTION public.admin_save_directory(uuid,jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_save_directory(uuid,jsonb) TO authenticated, service_role;