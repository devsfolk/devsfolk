# New Supabase Project Checklist

This checklist is for standing up a fresh Supabase project to replace the current egress-restricted one.

## 1. Run the schema

Run this file in the new project's SQL Editor:

- `supabase/fresh-project-schema.sql`

It includes:

- core storefront tables
- Printify tables
- Etsy tables
- RLS policies
- the `track_order(order_id, phone)` RPC
- the `product-images` Storage bucket and its policies

Note:

- The historical migration `database-migrations/002_add_templates_blueprint_id.sql` targets a legacy `templates` table that is not part of the current live schema. It is not needed in the fresh-project SQL.

## 2. Manual reconfiguration outside the schema

### Auth

- Create the admin user in Supabase Auth.
- Make sure email/password sign-in is enabled.
- No OAuth providers are wired up in this repo for Supabase Auth.
- There are no Supabase cron jobs or Edge Functions defined in the repo.

### Storage

- Create or verify the `product-images` bucket.
- The consolidated schema file creates it as a public bucket.
- The bucket needs authenticated write access for dashboard uploads.
- App-level enforcement is now in place for `product-images` uploads: only JPEG/PNG/WebP images up to 5 MB are accepted before upload.

### API settings

- No extra Supabase-side API configuration is required beyond the database, Auth, and Storage setup above.
- If you use Auth redirects for the dashboard, make sure the new project's allowed URLs match the deployed domain(s).

## 3. Environment variables to update in Vercel

Update these in both Production and Preview for the new Supabase project:

| Variable | Where it is used |
| --- | --- |
| `VITE_SUPABASE_URL` | Frontend Supabase client |
| `VITE_SUPABASE_ANON_KEY` | Frontend Supabase client |
| `SUPABASE_URL` | Server route fallback |
| `SUPABASE_ANON_KEY` | Server route fallback |
| `SUPABASE_SERVICE_ROLE_KEY` | Server routes and admin scripts |
| `VITE_SUPABASE_SERVICE_ROLE_KEY` | Server route fallback, if present |

Related bootstrap variables used by the repo:

| Variable | Where it is used |
| --- | --- |
| `SUPABASE_ADMIN_EMAIL` | `scripts/create-admin.ts` / `.cjs` |
| `SUPABASE_ADMIN_PASSWORD` | `scripts/create-admin.ts` / `.cjs` |

Other deployment variables currently in the repo, but not Supabase-project specific:

- `ETSY_TOKEN_ENCRYPTION_KEY`
- `VITE_APP_URL`
- `VITE_GA_MEASUREMENT_ID`

## 4. Quick go-live order

1. Create the Supabase project.
2. Run `supabase/fresh-project-schema.sql`.
3. Add the Auth admin user.
4. Create or verify the `product-images` bucket.
5. Update Vercel env vars for both Preview and Production.
6. Redeploy the app.
7. Confirm the dashboard login, storefront, and uploads all work.
