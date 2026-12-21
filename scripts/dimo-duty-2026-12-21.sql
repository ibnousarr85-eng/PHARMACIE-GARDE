-- Source consultée le 21/12/2026 : https://dimomed.com/pharmacie-de-garde/ (10 pages, 119 officines).
-- 34 correspondances DIMO déjà auditées, 85 fiches non rattachées laissées inchangées.
-- Les 85 autres publications restent non rattachées faute de correspondance certaine.
-- Période du 21 au 28 inclus : borne de fin exclusive le 29/12 à 00h UTC (Sénégal).
-- Aucun changement de téléphone, coordonnées, horaires habituels ni ancien historique.
WITH v(id,name,city,lat,lng,slug,hours) AS (VALUES
('eae78c49-4b24-4b61-9691-c5db8305a9e9','pharmacie Aminata','Pikine','14.7632368','-17.3957896','pharmacie-aminata','08h-23h'),
('021d1dda-1547-4dc8-8f10-98a99026fc92','Pharmacie Atlantique','Dakar','14.7299363','-17.4993946','pharmacie-atlantique-mamelle','09h-23h'),
('36754251-c713-4a7e-834c-334cd1e4bd02','Birane Ly','Keur Massar','14.7697755','-17.3141208','pharmacie-birane-ly','08h-22h'),
('9e2ca8b4-66cd-4e1a-a332-4aca6f89c30e','Pharmacie Ceerno Yaal','Pikine','14.7547888','-17.45352','pharmacie-ceerno-yall','08h-23h'),
('247dd51a-c1ff-4982-ba10-ed90c1706276','Pharmacie Centrale','Rufisque','14.7139799','-17.2734675','pharmacie-centrale','08h-22h'),
('fe52c1a9-dec1-43dd-98be-7f8597eefef0','Pharmacie Cheikh Marie Saliou','Dakar','14.743777','-17.463264','pharmacie-cheikh-marie-saliou','08h-23h'),
('d47b2182-c328-43a6-8802-b8c40006244c','Pharmacie Chifaoun','Dakar','14.682971','-17.450247','pharmacie-chifaoun','08h-22h'),
('61a67acb-226f-45b7-b235-3333e54fe21e','Pharmacie Cité Asecna','Dakar','14.729233','-17.4901917','pharmacie-cite-asecna','08h-23h'),
('2384d2cc-d758-46e6-bfad-a08459e97919','Pharmacie Cité-Avion','Dakar','14.7223821','-17.4844091','pharmacie-cite-avion','08h-23h'),
('824a6a69-3861-4113-b379-46cf1158fa0b','Pharmacie Conseil','Dakar','14.7368772','-17.46469','pharmacie-conseil','08h-22h'),
('8a679d21-231a-415e-bbfa-e3bc70c39ddc','DARDANELLES','Dakar','14.6720094','-17.4414023','pharmacie-dardanelles','08h-22h'),
('28585cc0-371b-43b4-b007-f58c7e54db09','Pharmacie de la Renaissance','Dakar','14.7203691','-17.4910511','pharmacie-de-la-renaissance-ouakam','24h/24'),
('3b06a8da-1358-4cc4-b948-dce252b1bf11','Pharmacie Scat Urbam','Dakar','14.7360273','-17.4605299','pharmacie-de-la-scat-urban','09h-23h'),
('67a45eed-1fa6-4045-9cdf-d3bf16aba010','Pharmacie du Guet','Dakar','14.6689567','-17.4300082','pharmacie-du-guet','08h-19h'),
('6ac316d5-124c-423d-a4d5-21aac1651ff6','Pharmacie El Hadji Haidra et Awa','Dakar','14.7414793','-17.461575','pharmacie-el-hadji-aidara-awa','08h-23h'),
('25849d12-9e79-4fda-aba1-2043fd9960f4','Pharmacie Fass','Rufisque','14.7233462','-17.2773412','pharmacie-fass','08h-22h'),
('c34bff31-999b-49a0-a8af-eae0494d7683','Pharmacie Fatou Ideu Si','Dakar','14.7433972','-17.4588689','pharmacie-fatou-ideu-sy','07h-23h'),
('fe8c437e-ca9c-4233-a13f-3d3ac829bc27','Pharmacie Guigon','Dakar','14.6691829','-17.4371975','pharmacie-guigon','07h-22h'),
('b5597faa-8dbd-488f-a9bb-7d8e8b88fa26','Pharmacie Kermel','Dakar','14.6701108','-17.4300683','pharmacie-kermel','08h-23h'),
('980174cf-e5f1-4036-8d50-5316ee34cf27','Pharmacie Mactar Diaw','Dakar','14.7280961','-17.4428303','pharmacie-mactar-diaw','08h-22h'),
('4ba96962-8c74-4e83-8493-92114cfc7f07','Pharmacie Maodo Malick','Dakar','14.739572','-17.4618722','pharmacie-maodo-malick','08h-22h'),
('3a120bdb-a71c-4f6b-899b-c5cb6b7ebdef','Pharmacie medina','Dakar','14.6830453','-17.4516787','pharmacie-medina','08h-21h'),
('37ce31d5-1391-4c88-9441-ba390b8b3d4f','Pharmacie Mere Bity','Pikine','14.7642857','-17.4390761','pharmacie-mere-bity','08h-01h'),
('e5a96a77-5741-4477-949c-2d5604dd9103','Pharmacie Mignel','Dakar','14.7378287','-17.4483805','pharmacie-mignel','08h-23h'),
('180d67d0-1bc8-49bc-880a-537bd95d672f','Pharmacie Moderne','Rufisque','14.7151582','-17.2756648','pharmacie-moderne','08h-22h'),
('5310f48f-906d-4de7-9b4d-0c497a5df44d','Pharmacie Mossane','Guédiawaye','14.7840954','-17.3794167','pharmacie-mossane-2','08h-23h'),
('2e4fad9b-b7dd-494d-8841-a1d8082c34c0','Pharmacie Mandela','Dakar','14.6626636','-17.4351736','pharmacie-nelson-mandela','24h/24'),
('68698619-23af-454b-a3d2-be174a4708ad','Pharmacy de la République','Dakar','14.6649803','-17.4352079','pharmacie-republique','08h-22h'),
('f14efb4d-3267-4574-9d0e-2fbc3de832e5','Pharmacie Seydou Nourou Tall','Pikine','14.7598215','-17.4338546','pharmacie-seydou-nourou-tall','07h-23h'),
('01137ea1-75fa-49d5-9016-feff6e2c83a1','Pharmacie Shelter','Dakar','14.7407529','-17.4591099','pharmacie-shelter-2','08h-23h'),
('26ebad6c-2156-447e-a099-cbd603391ec0','Pharmacie Sonatel 1','Dakar','14.7393427','-17.4655295','pharmacie-sonatel-1','24h/24'),
('fba8770c-0092-4f16-aa5a-2e14dcc14524','Pharmacie Sud Foire','Dakar','14.7394466','-17.4688312','pharmacie-sud-foire','08h-00h'),
('1747d598-bac8-4bb1-af0d-8a71f30789eb','Pharmacie Woré Fall','Dakar','14.7381504','-17.4446001','pharmacie-wore-fall','08h-00h'),
('db0bdf36-2838-401b-82da-1a2b42592af2','Pharmacie Yacine','Pikine','14.7570722','-17.4394802','pharmacie-yacine','24h/24')), matched AS (
SELECT p.id,v.slug,v.hours FROM v JOIN public.pharmacies p ON p.id=v.id::uuid
WHERE lower(translate(p.name,'ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇàâäéèêëîïôöùûüç','AAAEEEEIIOOUUUCaaaeeeeiioouuuc'))=lower(translate(v.name,'ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇàâäéèêëîïôöùûüç','AAAEEEEIIOOUUUCaaaeeeeiioouuuc'))
AND lower(translate(p.city,'ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇàâäéèêëîïôöùûüç','AAAEEEEIIOOUUUCaaaeeeeiioouuuc'))=lower(translate(v.city,'ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇàâäéèêëîïôöùûüç','AAAEEEEIIOOUUUCaaaeeeeiioouuuc'))
AND p.lat=v.lat::double precision AND p.lng=v.lng::double precision
AND p.information_source LIKE '%/structures-de-sante/'||v.slug||'/%'
)
INSERT INTO public.duty_rotations(evidence_key,pharmacy_id,starts_at,ends_at,published_hours,source,source_url,checked_at,validation_status)
SELECT 'dimo:2026-12-21:'||slug,id,'2026-12-21T00:00:00Z','2026-12-29T00:00:00Z',hours,
'DIMO Santé — non confirmée SPPS/ARP','https://dimomed.com/pharmacie-de-garde/',now(),'source_checked'
FROM matched ON CONFLICT (evidence_key) DO NOTHING RETURNING pharmacy_id;
