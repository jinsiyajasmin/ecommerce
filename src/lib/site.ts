export function siteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  const netlify = (process.env.URL || process.env.DEPLOY_PRIME_URL)?.trim().replace(/\/$/, "");
  const local = !configured || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured);
  if (!local && configured) return configured;
  return netlify || configured || "http://localhost:3000";
}
