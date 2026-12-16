/** Canonical public origin. Set NEXT_PUBLIC_SITE_URL to the production domain. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://cruzcontroltours.com"
).replace(/\/+$/, "");

export function canonicalUrl(path = "/"): string {
  return new URL(path.replace(/^\/+/, ""), `${SITE_URL}/`).toString();
}
