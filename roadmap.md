# GARDE — roadmap

- [x] Audit Toutes, Moins de 2 km and Avec téléphone; enrich ten sourced Ouest Foire entries, including two new complete schedules and phones. Eleven tests pass; mobile category clicks, enriched detail and tel link verified without hiding incomplete pharmacies.
- [ ] Complete remaining directory details — Ouest Foire has 23/46 complete entries (7 missing phones, 23 missing schedules); Sacré-Cœur has 33/66 complete (17 missing phones, 33 missing schedules). Blocked by missing/malformed DIMO publications and unresolved identities; requires pharmacy confirmation or another reliable source.

- [x] Check all 34 active pharmacy DIMO pages: all now have phones and addresses, 26 have complete habitual schedules; eight absent/malformed/homonymous schedules remain unknown. Archive evidence and additional numbers; show uncertain published hours separately. Twelve targeted tests pass; search/detail/calls and mobile rendering verified.
- [ ] Complete eight remaining habitual schedules — blocked by missing/malformed DIMO hours (Renaissance, Fass, Sud Foire, Mandela, Centrale, Chifaoun, Moderne) and a Thiès homonym linked to Principale in Pikine; requires corrected publication or pharmacy confirmation.

- [x] Enrich the demonstration directory from ten additional live DIMO details: five existing entries enriched, Cheikh Marie Saliou and Chifaoun added with dated rotations; three conflicting positions retained for review. Public search, phone links, dates and mobile details verified; existing demo stocks unchanged.

- [x] Recover supplied directory lists as unverified candidates without overwriting conflicting existing contacts (23 previous rows and 22 newly cited rows retained).
- [x] Separate permanent directory metadata and historic duty rotations; extend existing public search/detail and admin management without redesign.
- [x] Verify DIMO publication for 14 November 2026: all 95 source entries archived, 31 uniquely matched rotations imported for 14–21 November; 64 identities await exact location/identity checks, never invented.
- [x] Test search filters, active dates, admin access controls and existing public UI (35 tests pass; signed-in non-admin denied, public desktop/mobile verified).

- [x] Add isolated Soutenance demo stocks to the eight audited pharmacies; verify medicine search, distance ordering, labels, real-only mode and phone links (28 tests pass, desktop/mobile flow checked).

- [x] Harden GPS retries and precise errors; verify both home controls, mobile loading feedback, and all 25 tests.

- [x] Apply the supplied November DIMO rotation to eight unambiguous existing pharmacies and verify public duty results; eight absent or ambiguous identities left unchanged.

- [x] Import real Senegal pharmacies (OpenStreetMap) into the database
- [x] Nearest-pharmacy search from user position
- [x] Medicines catalog + per-pharmacy stock in database
- [x] Pharmacist accounts that can update their pharmacy's stock and on-duty status
- [x] Screens matching mockups: home, pharmacy list, pharmacy detail, medicine search
- [x] Branding: site title, header and mentions show « GARDE » + « Votre santé, près de vous. »
- [x] Bottom tab bar (Accueil, Pharmacies, Médicaments, Espace Pharmacien) + clear back buttons
- [x] Admin approval of pharmacist requests before they can manage a pharmacy
- [x] Responsive desktop/tablet layout (top nav, 2-col home, list + map, wide detail pages)
- [x] Add region, department and city pharmacy filters without changing GPS location
- [x] Add admin pharmacy search, contact editing and publication-backed duty activation; verify the public on-duty navigation and validation tests
- [x] Verify admin edits end-to-end and read back through public filters — waiting on an authorized admin account; none exists yet
- [x] Make Ibnou's account an admin — account identified, waiting on explicit approval to grant administrator access
- [ ] End-to-end test of the pharmacist space — waiting on a real pharmacist account (sign-up needs e-mail confirmation)

## Admin space mission (8 Dec 2026) — done; 35 duties unchanged, CRUD/requests/non-admin checks pass
- [x] Reference state: 35 pharmacies on duty on 8 Dec (public duty logic unchanged)
- [x] Admin role granted to ibnousarr85@gmail.com
- [x] Database: active/inactive, delete, duty kinds (régulière/exceptionnelle), habitual duty days, user requests table
- [x] Admin Pharmacies page (table, filters, pagination, completeness, detail panel, add/edit/delete) and Gardes page (table, filters, CRUD, habitual days)
- [x] Fix typecheck errors, then verify in browser
- [x] Demandes centre for user requests + public "Signaler / Proposer" form
- [x] Admin login page, top bar with profile, Admin link in public tabs
- [x] Public cards: open/closed status, duty dates; completeness report
- [ ] Complete remaining listings (phones, usual hours, 2 region/department) — needs reliable published sources or pharmacy confirmation

## Améliorations de présentation et accès (11 décembre)
- [x] Itinéraire depuis la position actuelle : pharmacie la plus proche interrogée via RPC, départ GPS et modes voiture/pied/transports, guidage externe Google Maps. Liens vérifiés sur mobile ; guidage réel à confirmer sur le site publié.
- [x] Récupération du mot de passe administrateur par e-mail et page publique protégée contre les liens absents ; aucun mot de passe lisible ni codé. Entrée et lien invalide vérifiés.
- [x] Enrichir Pharmacies, Gardes et Demandes : guides de traitement, indicateurs réels contextualisés, source des gardes et badges ; tableau de bord inchangé.
- [x] Vérifier les parcours publics GPS/itinéraire, les trois pages admin dans le navigateur et les 66 tests.

- [ ] Confirmer la réception du lien de récupération et choisir le mot de passe — attend la publication de la nouvelle page et l’ouverture de l’e-mail par le propriétaire ; aucun e-mail de test envoyé ni mot de passe changé.

## Présentation admin et catalogue (15 décembre)
- [x] Fond bleu ciel commun à toutes les pages admin.
- [x] Filtres temporels fonctionnels du tableau de bord.
- [x] Cinquième rubrique Médicaments avec gestion réelle, recherche, pagination et protection des stocks.
- [x] Vérifications navigateur des cinq pages, CRUD temporaire et visibilité publique ; 72 tests passent ; contrôle d’accès catalogue et protection des stocks.

## Actualisation DIMO (15 décembre)
- [x] Vérifier et archiver les 121 gardes de la publication nationale (11 pages).
- [x] Importer 34 rotations du 15 au 22 décembre inclus, avec identité, ville, position et fiche source protégées ; garder l'historique et les horaires habituels inchangés.
- [x] Vérifier les 34 résultats publics, le 22 inclus, le 23 exclu et les 35 anciennes rotations dans le navigateur.
- [ ] Rattacher les 87 publications restantes — identité et position exactes non confirmées ; Principale est publiée à Thiès et ne doit pas être attribuée à l'officine homonyme de Pikine.

## Actualisation DIMO (21 décembre)
- [x] Vérifier et archiver les 119 publications nationales sur dix pages ; confirmer les 34 identités auditées.
- [x] Ajouter les 34 rotations du 21 au 28 décembre inclus avec source et vérification du 21 décembre à 08:04 UTC ; les 110 anciennes rotations sont conservées.
- [x] Vérifier les 34 résultats publics, le 28 inclus, le 29 exclu et la période précédente dans le navigateur ; neuf tests ciblés et contrôle du projet réussis.
- [ ] Rattacher les 85 autres publications — en attente de correspondances certaines avec les fiches existantes.

## Planning interne des cliniques
- [x] Créer adhésions validées, nuits et échanges atomiques avec notifications privées aux pharmacies liées ; préserver les 144 rotations DIMO.
- [x] Ajouter calendrier admin, connexion et espace personnel, et boîte de notifications des pharmaciens.
- [ ] Tester les droits, le double accord, l'approbation, les conflits et les notifications ; vérifier les écrans.

- [ ] Mise en service des cliniques — attend leurs noms réels, les pharmacies destinataires et les inscriptions du personnel confirmées par e-mail ; configuration disponible dans Cliniques. Réception dans l’espace d’un vrai propriétaire pharmacien et confirmation d’e-mail à vérifier lors de la mise en service.
