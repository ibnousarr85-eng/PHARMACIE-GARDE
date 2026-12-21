<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Architecture rules

- Pharmacy rows come from an OpenStreetMap import (`osm_id`, `source='osm'`) plus pharmacist-added rows (`source='pharmacist'`); never invent pharmacy data — real data only.
- Nearest-pharmacy search runs in the database (`nearest_pharmacies` / `pharmacies_with_medicine` RPCs, haversine) so the browser never downloads the whole country.
- Geographic pharmacy filtering uses `search_pharmacy_directory` (legacy nearest RPCs delegate to it) and official OCHA COD-AB v02 department polygons, including Keur Massar; choices come from `pharmacy_geographic_options`, and URL geography/date/page selections never change LocationProvider GPS coordinates. Database pagination exposes the whole directory without a country-wide download.
- A pharmacist account owns at most one pharmacy via `pharmacies.owner_id`; pharmacists only file `pharmacy_requests`, and ownership is set (or a pharmacist pharmacy created) solely by the admin-only `review_pharmacy_request` RPC (a trigger blocks other owner_id edits) so stock RLS can trust it.
- Admins are rows in `user_roles` checked with `has_role`; never derive admin status from profile data or client storage.
- Admin pharmacy edits use the field-limited `admin_update_pharmacy` RPC, which verifies the caller role and validates duty publication dates and phone format; public lists poll every 15 seconds and mutation caches are invalidated to keep changes visible without widening owner permissions.
- Navigation (bottom tab bar below `md`, `TopNav` header at `md+`) and the `BackLink` pill live in `AppShell`, so every page gets the same navigation.
- Stock writes go straight from the browser with RLS checking pharmacy ownership; no server function needed.
- Soutenance stock lives only in pharmacy_demo_stock with read-only public access; separate demo queries and labeled UI keep synthetic quantities/prices out of real availability and pharmacist inventory. Demo results retain real duty dates and phone numbers.
- User position lives in `LocationProvider` (src/lib/location.tsx), persisted in localStorage, with a city fallback list when GPS is denied.
- GPS requests retry unavailable or timed-out high-accuracy fixes once at lower accuracy, but never retry denied permission, so mobile failures recover without repeated permission requests.
- Public detail pages load via `src/lib/public.functions.ts` (publishable-key server client) so SSR can set per-page titles.
- UI is mobile-first: below `md` it stays the max-w-md phone frame from the mockups; `md:` classes add the wide desktop/tablet layout, and `AppShell` `footer` is mobile-only.
- Interactive maps use Leaflet imported dynamically inside effects (`PharmacyMap`) and mounted only at md+, so SSR never evaluates it.
- One-off duty imports use privileged data-query tools and replayable SQL scripts with audited UUID plus accent/case-insensitive name and city guards; leave unresolved identities unchanged to prevent cross-city updates.
- Permanent directory evidence is stored separately from duty_rotations; imported conversation claims remain unverified candidates, and only uniquely matched pharmacies with exact existing coordinates can be linked. Rotations use dated source evidence and never populate habitual hours.
- Public user requests live in `support_requests` (anonymous insert-only, admin read/update via RLS + trigger-locked content), separate from pharmacist `pharmacy_requests`, so visitor reports never edit listings automatically.
- Open/closed status uses only unambiguous daily ranges (`src/lib/opening-hours.ts`) and shows unknown otherwise.

- Directions use Google Maps universal navigation URLs with LocationProvider origin and real pharmacy coordinates; no fabricated routes or travel times.
- Password recovery uses Cloud Auth recovery links on the public reset-password route; never hard-code or disclose account passwords.
- AdminPageGuide provides editorial guidance for management pages; dashboard period filters scope incoming requests only, while duty and directory figures remain current.
- Admin medicine management uses the existing medicines table with role-based RLS; block deletion of medicines referenced by real or demo stocks to preserve declarations.
- All admin child pages inherit decorative sky-blue shapes from AdminLayout, avoiding duplicated page backgrounds.
- Internal clinic calendars use approved clinic_members memberships, immutable shift times and transactional RPCs for two-party swaps plus admin review; pharmacy_notifications are owner-private and generated in the approval transaction, never altering public duty_rotations.
