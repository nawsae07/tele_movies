# Database setup

Create a new Supabase project and apply every file in supabase/migrations in numeric order (001 to 031). This includes public table grants and the reviewed catalog policy.

General-audience approval defaults to false. Public catalog rows must be published, active, manually entered, reviewed and outside Trash. The related-video and category-count functions use the caller's row-level permissions. Legacy provider tables remain for schema compatibility and have no automatic ingestion routes.

Use the admin interface to review and publish each video. Do not import a previous catalog into this deployment.
