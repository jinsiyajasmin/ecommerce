export function siteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const host = (process.env.URL || process.env.DEPLOY_PRIME_URL || (vercel && `https://${vercel}`))?.trim().replace(/\/$/, "");
  const local = !configured || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured);
  if (!local && configured) return configured;
  return host || configured || "http://localhost:3000";
}
