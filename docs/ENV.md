# Environment variables

Copy nextjs-frontend/.env.example. Use a fresh Supabase project's values.

- NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: public build and runtime variables.
- NEXT_PUBLIC_SITE_URL: canonical HTTPS domain.
- SUPABASE_SECRET_KEY: server-only database access.
- ADMIN_SESSION_SECRET: long random signing secret; used to bootstrap the first admin.
- ADMIN_BOOTSTRAP_SECRET: optional separate first-admin secret.
- SMTP variables: optional password-reset delivery.

Keep private values in Coolify runtime secrets, outside the repository.
