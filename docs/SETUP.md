# Local setup

Use Node.js 22 or newer and a fresh Supabase project. Apply the SQL migrations through 031 in numeric order. Copy nextjs-frontend/.env.example to .env.local and set this project's values. Change the local site URL to http://localhost:3000.

Run npm ci and npm run dev from nextjs-frontend. Verify the home page, /api/health/db and /admin/login. Create the first admin using the bootstrap secret, then add a reviewed, licensed video.
