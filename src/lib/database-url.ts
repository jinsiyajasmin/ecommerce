// On Vercel a local address can never work, so it counts as not set.
function usable(url: string | undefined) {
  const value = url?.trim();
  if (!value) return undefined;
  if (process.env.VERCEL && /@?(localhost|127\.0\.0\.1|\[::1\])[:/]/i.test(value)) return undefined;
  return value;
}

export function databaseUrl() {
  return usable(process.env.NETLIFY_DB_URL) ?? usable(process.env.DATABASE_URL);
}

// Migrations need a direct connection. Neon on Vercel provides one as DATABASE_URL_UNPOOLED.
export function migrationUrl() {
  return usable(process.env.NETLIFY_DB_URL) ?? usable(process.env.DATABASE_URL_UNPOOLED) ?? databaseUrl();
}

/** Without a database the store shows the sample juices and takes no orders. */
export function hasDatabase() {
  return Boolean(databaseUrl());
}
