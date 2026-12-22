# Deploy Ko Myo Video with Coolify

## Fresh database

Create a new Supabase project. Apply the SQL files in supabase/migrations in ascending numeric order through 031. The final migration requires manual approval for public playback. Begin with an empty catalog and do not import an older dataset.

## Coolify application

| Setting | Value |
|---|---|
| Repository | https://github.com/nawsae07/tele_movies.git |
| Branch | main |
| Base directory | /nextjs-frontend |
| Build pack | Dockerfile |
| Port | 3000 |
| Application domain | https://komyonaing.com |

Use a VPS with sufficient memory for both Coolify and application builds. Node.js 22 is selected by the Dockerfile.

Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, NEXT_PUBLIC_SITE_URL and SUPABASE_SECRET_KEY using the fresh project. Generate a long random ADMIN_SESSION_SECRET and optionally a separate ADMIN_BOOTSTRAP_SECRET. Public build variables must also be available during the Docker build. Server secrets belong in runtime variables.

## DNS and first launch

Point the domain's apex A record to the VPS public IPv4. If using a DNS proxy, allow Coolify to obtain its TLS certificate and use strict HTTPS origin encryption. Set the application's domain in Coolify and deploy. Verify HTTPS and /api/health/db. Create the initial admin at /admin/login using the bootstrap secret.

In Admin → Videos, review the whole video and its thumbnail before approving it. The form accepts direct media on Wikimedia Commons, NASA, W3C and this project's Supabase public storage, plus privacy-enhanced YouTube embeds. Only publish material suitable for general audiences with appropriate sharing permissions.
