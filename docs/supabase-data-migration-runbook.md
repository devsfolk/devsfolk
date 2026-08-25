# Supabase Data Migration Runbook

Use this when you need to move a live Supabase project with real data instead of starting from scratch.

## Recommended export format

Prefer a two-part SQL export plus a storage-file export:

1. schema SQL
2. data SQL
3. bucket file sync for `product-images`

This keeps the database portable and preserves uploaded media separately.

## 1. Export the schema

Use `pg_dump` against the source database:

```bash
pg_dump "$DATABASE_URL" \
  --schema-only \
  --no-owner \
  --no-privileges \
  --schema=public \
  --schema=storage \
  > exports/schema.sql
```

If you only want the app tables and bucket metadata, the important schemas are:

- `public`
- `storage`

## 2. Export the data

Use `pg_dump` in data-only mode:

```bash
pg_dump "$DATABASE_URL" \
  --data-only \
  --inserts \
  --column-inserts \
  --no-owner \
  --no-privileges \
  --schema=public \
  --schema=storage \
  > exports/data.sql
```

This covers the app data that currently lives in Supabase tables, including:

- orders
- products
- categories
- reviews
- store settings
- Printify catalog/design/credential tables
- Etsy credential/shop/listing/order tables
- storage bucket metadata rows

If you ever need auth users as well, export `auth.users` separately. The app itself does not depend on a full auth-user migration for a fresh setup because the admin user can be recreated manually.

## 3. Export the actual bucket files

The database dump only captures `storage.buckets` and `storage.objects` metadata. It does not include the file bytes stored in the bucket.

For the `product-images` bucket, copy the bucket contents to a local archive folder using the Supabase Storage API or a storage sync tool. Keep the file tree alongside the SQL dump so the bucket can be restored later.

Suggested archive layout:

```text
exports/
  schema.sql
  data.sql
  storage/
    product-images/
      ...
```

## 4. Import into a new Supabase project

Recommended restore order:

1. Run the schema SQL in the new project.
2. Create or verify the `product-images` bucket.
3. Restore the bucket files.
4. Run the data SQL.
5. Recreate any auth users manually if needed.
6. Update the app environment variables and redeploy.

## 5. Tables that should be present in the export

The current app stores its business data in these tables:

- `store_settings`
- `categories`
- `products`
- `reviews`
- `orders`
- `printify_catalog`
- `printify_designs`
- `printify_credentials`
- `etsy_credentials`
- `etsy_shop_tokens`
- `etsy_shops`
- `etsy_listings`
- `etsy_listing_variations`
- `etsy_personalization_questions`
- `etsy_orders`

## 6. Practical note

If you want a single-file SQL import for a one-time move, use the schema SQL plus a data-only SQL export.
If you want a more portable backup archive, keep the SQL files and the bucket files together as one dated export bundle.

