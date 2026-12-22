/**
 * Server env helpers. Read server environment variables.
 * Never import this module from client components.
 */

/**
 * Supabase renamed its API key env vars when publishable/secret keys replaced
 * the legacy anon/service_role JWTs. Accept both spellings so existing
 * deployments keep working while new ones can use the current names.
 */
export const SUPABASE_URL_ENV_NAMES = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_URL",
] as const;

export const SUPABASE_PUBLIC_KEY_ENV_NAMES = [
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
] as const;

export const SUPABASE_SECRET_KEY_ENV_NAMES = [
  "SUPABASE_SECRET_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

export function readProcessEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value || undefined;
}

/** First non-empty value from process.env, in priority order. */
export function readFirstProcessEnv(names: readonly string[]): string | undefined {
  for (const name of names) {
    const value = readProcessEnv(name);
    if (value) return value;
  }
  return undefined;
}

export async function resolveFirstServerEnv(names: readonly string[]): Promise<string | undefined> {
  return readFirstProcessEnv(names);
}

export async function resolveServerEnv(name: string): Promise<string | undefined> {
  return readProcessEnv(name);
}

export function isPlaceholderSupabaseUrl(url: string | undefined): boolean {
  if (!url) return true;
  return url.includes("your-project") || url.includes("example.supabase");
}

export function isPlaceholderKey(value: string | undefined): boolean {
  if (!value) return true;
  const key = value.trim();
  return (
    key === "your-anon-key" ||
    key === "your-service-role-key" ||
    key === "your-legacy-anon-key" ||
    key === "your-legacy-service-role-key" ||
    key === "your-anon-or-publishable-key" ||
    key === "your-publishable-key" ||
    key === "your-secret-key" ||
    key === "service-role-key" ||
    key.startsWith("replace-with") ||
    key.startsWith("sb_publishable_your") ||
    key.startsWith("sb_secret_your") ||
    key.startsWith("sb_publishable_...") ||
    key.startsWith("sb_secret_...")
  );
}

/** Secret required to create the first admin when admin_users is empty. */
export async function resolveAdminBootstrapSecret(): Promise<string | undefined> {
  return (
    (await resolveServerEnv("ADMIN_BOOTSTRAP_SECRET")) ||
    (await resolveServerEnv("ADMIN_SESSION_SECRET"))
  );
}
