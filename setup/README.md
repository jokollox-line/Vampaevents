# VAMPA Backstage setup (not provisioned)
The public site remains independent of any backend until backend-config.js is configured. Backstage is at /backstage/ and has no public navigation entry; authentication and database policies, not the hidden URL, protect data.
1. Create a dedicated VAMPA Supabase project (never use Finishline or Tal-Kondominju).
2. Review and apply vampa-schema.sql in that project. Create invited administrator accounts, disable open signup, then add their Auth UUIDs to vampa_admins. Set MFA/account recovery policy as appropriate.
3. Put only project URL and publishable key in backend-config.js. Test admin login, unapproved login, anonymous media listing, unauthorized upload/delete, and approved upload/delete. Uploaded objects are deliberately public; do not upload private materials.
4. Analytics is staged but intentionally disabled: implement a rate-limited ingestion endpoint and adapt public-backend.js to use it before enabling analyticsEnabled. No direct anon insert permission is granted. Test consent, withdrawal, visibility, time measurement and RLS. Add published privacy notice and 30-day deletion job before collecting anything. Daily IDs represent browsers, not actual individuals; active time is approximate.
5. The newsletter is a separate pending integration.
6. No service credentials in frontend or repository. Browser tokens are held in memory only, and the admin must sign in again after reload or expiry.
The public page is a single scroll page, so analytics distinguishes sections rather than pretending they are separate URLs. Managed media takes precedence over bundled fallback artwork. Removing all managed media restores the fallback. Admin media deletion removes metadata and the object; a partial failure is reported.
