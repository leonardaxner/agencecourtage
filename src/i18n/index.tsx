import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { CONFIG, trackEvent } from '../lib/analytics'
import { DICT, LOCALES, type Locale, type SiteCopy } from './translations'

export type { Locale, SiteCopy }
export { LOCALES, DICT }

const STORAGE_KEY = 'aurel_locale'
const DEFAULT_SITE = 'https://aurel-finance.li'

function isLocale(v: string | null | undefined): v is Locale {
  return Boolean(v && (LOCALES as string[]).includes(v))
}

function initialLocale(): Locale {
  if (typeof window === 'undefined') return 'fr'
  const fromUrl = new URLSearchParams(window.location.search).get('lang')
  if (isLocale(fromUrl)) return fromUrl
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isLocale(saved)) return saved
  } catch {
    /* private browsing */
  }
  return 'fr'
}

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = value
}

/** Keeps lang, canonical, hreflang alternates, social cards and JSON-LD in sync. */
function syncMeta(locale: Locale, t: SiteCopy) {
  const site = CONFIG.siteUrl || DEFAULT_SITE
  const suffix = locale === 'fr' ? '' : `?lang=${locale}`
  const pageUrl = `${site}/${suffix}`
  const ogImage = `${site}/images/og-aurel.jpg`

  document.documentElement.lang = locale
  document.title = t.meta.title
  setMeta('name', 'description', t.meta.description)
  setMeta('name', 'keywords', t.meta.keywords)
  setMeta('property', 'og:title', t.meta.ogTitle)
  setMeta('property', 'og:description', t.meta.ogDescription)
  setMeta('property', 'og:locale', t.meta.ogLocale)
  setMeta('property', 'og:url', pageUrl)
  setMeta('property', 'og:image', ogImage)
  setMeta('property', 'og:image:secure_url', ogImage)
  setMeta('property', 'og:image:alt', t.meta.ogTitle)
  setMeta('name', 'twitter:title', t.meta.ogTitle)
  setMeta('name', 'twitter:description', t.meta.twitterDescription)
  setMeta('name', 'twitter:image', ogImage)

  const setLink = (rel: string, href: string, hreflang?: string) => {
    const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`
    let el = document.querySelector<HTMLLinkElement>(selector)
    if (!el) {
      el = document.createElement('link')
      el.rel = rel
      if (hreflang) el.hreflang = hreflang
      document.head.appendChild(el)
    }
    el.href = href
  }
  setLink('canonical', pageUrl)
  setLink('alternate', `${site}/`, 'fr')
  setLink('alternate', `${site}/?lang=en`, 'en')
  setLink('alternate', `${site}/?lang=de`, 'de')
  setLink('alternate', `${site}/`, 'x-default')

  const ld = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]')
  if (ld?.textContent) {
    try {
      const data = JSON.parse(ld.textContent)
      const json = JSON.stringify(data).split(DEFAULT_SITE).join(site)
      const graph = JSON.parse(json)['@graph'] as Record<string, unknown>[]
      const org = graph.find((n) => n['@type'] === 'FinancialService')
      const website = graph.find((n) => n['@type'] === 'WebSite')
      const webpage = graph.find((n) => n['@type'] === 'WebPage')
      if (org) {
        org.description = t.meta.jsonLdDescription
        org.name = DICT[locale].hero.loaderLabel
        org.areaServed = t.meta.areaServed.map((name) => ({ '@type': 'Country', name }))
      }
      if (website) website.inLanguage = locale
      if (webpage) {
        webpage.inLanguage = locale
        webpage.name = t.meta.title
        webpage.description = t.meta.jsonLdDescription
      }
      ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)
    } catch {
      /* keep the static JSON-LD if parsing fails */
    }
  }
}

type I18nContextValue = {
  locale: Locale
  setLocale: (next: Locale) => void
  t: SiteCopy
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  // layout effect: <html lang> and meta are set before child effects (e.g. the first page_view) run
  useLayoutEffect(() => {
    syncMeta(locale, DICT[locale])
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    if (!isLocale(next)) return
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
    const url = new URL(window.location.href)
    if (next === 'fr') url.searchParams.delete('lang')
    else url.searchParams.set('lang', next)
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
    setLocaleState(next)
    trackEvent('language_change', { language: next })
  }, [])

  const value = useMemo(() => ({ locale, setLocale, t: DICT[locale] }), [locale, setLocale])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
