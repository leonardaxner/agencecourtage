/* Keeps canonical, Open Graph and structured-data URLs in sync with the
   configured production domain (VITE_SITE_URL). No-op when unset. */
import { CONFIG } from './analytics'

const DEFAULT_DOMAIN = 'https://aurel-finance.li'

export function syncSeoUrls() {
  const site = CONFIG.siteUrl
  if (!site || site === DEFAULT_DOMAIN) return

  document.querySelectorAll<HTMLLinkElement>('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((el) => {
    if (el.href.startsWith(DEFAULT_DOMAIN)) el.href = el.href.replace(DEFAULT_DOMAIN, site)
  })
  document.querySelectorAll<HTMLMetaElement>('meta[property="og:url"], meta[property="og:image"], meta[property="og:image:secure_url"], meta[name="twitter:image"]').forEach((el) => {
    if (el.content.startsWith(DEFAULT_DOMAIN)) el.content = el.content.replace(DEFAULT_DOMAIN, site)
  })
  document.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]').forEach((el) => {
    if (el.textContent?.includes(DEFAULT_DOMAIN)) el.textContent = el.textContent.split(DEFAULT_DOMAIN).join(site)
  })
}
