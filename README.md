# Ko Myo Video

A Next.js general-audience video catalog and admin console. Only reviewed, licensed videos can be published. Admins manually approve each video's title, description, thumbnail and playback source.

## Getting started

1. Create a fresh Supabase project and apply every SQL migration in numeric order, through 031.
2. Copy nextjs-frontend/.env.example to .env.local and fill in that project's credentials.
3. Install dependencies and run with Node.js 22.

```sh
cd nextjs-frontend
npm ci
npm run dev
```

Open http://localhost:3000 and http://localhost:3000/admin/login. The first admin uses the configured bootstrap secret.

See [Coolify deployment](docs/COOLIFY_DEPLOY.md) for production on komyonaing.com, and [database setup](docs/DATABASE.md) for schema and review rules.
