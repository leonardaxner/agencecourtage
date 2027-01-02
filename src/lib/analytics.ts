/* ==========================================================================
   Analytics & advertising layer for Aurel
   - Consent-first: nothing loads before opt-in (EEA / Liechtenstein GDPR).
   - All tag IDs are optional and configured through VITE_* env variables.
   - Captures UTM / click IDs and attaches them to conversion events.
   ========================================================================== */

export type Consent = { necessary: true; analytics: boolean; marketing: boolean }

const CONSENT_KEY = 'aurel_consent_v1'
const ATTR_KEY = 'aurel_attribution_v1'

export const CONFIG = {
  siteUrl: (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, ''),
  gtmId: import.meta.env.VITE_GTM_ID || '',
  gaId: import.meta.env.VITE_GA_ID || '',
  adsId: import.meta.env.VITE_GOOGLE_ADS_ID || '',
  adsConversionLabel: import.meta.env.VITE_GOOGLE_ADS_CONVERSION_LABEL || '',
  metaPixelId: import.meta.env.VITE_META_PIXEL_ID || '',
  linkedinPartnerId: import.meta.env.VITE_LINKEDIN_PARTNER_ID || '',
  linkedinConversionId: import.meta.env.VITE_LINKEDIN_CONVERSION_ID || '',
  tiktokPixelId: import.meta.env.VITE_TIKTOK_PIXEL_ID || '',
}

const ATTR_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'gclid',
  'fbclid',
  'li_fat_id',
  'ttclid',
  'msclkid',
] as const

type Params = Record<string, unknown>
type TagWindow = Window & {
  dataLayer?: Params[]
  gtag?: (...args: unknown[]) => void
  fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string }
  ttq?: { track: (event: string, params?: Params) => void; load?: (...args: unknown[]) => void }
  lintrk?: (action: string, params?: Params) => void
  _linkedin_partner_id?: string
  _linkedin_data_partner_ids?: string[]
}

const w = () => window as unknown as TagWindow
const loaded = new Set<string>()

function loadScript(id: string, src: string, onLoad?: () => void) {
  if (loaded.has(id) || document.getElementById(id)) return
  loaded.add(id)
  const s = document.createElement('script')
  s.id = id
  s.async = true
  s.src = src
  if (onLoad) s.addEventListener('load', onLoad, { once: true })
  document.head.appendChild(s)
}

/* --------------------------------------------------------------------------
   Consent
   -------------------------------------------------------------------------- */
export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY)
    if (!raw) return null
    const c = JSON.parse(raw) as Partial<Consent>
    if (typeof c.analytics !== 'boolean' || typeof c.marketing !== 'boolean') return null
    return { necessary: true, analytics: c.analytics, marketing: c.marketing }
  } catch {
    return null
  }
}

export function saveConsent(consent: Omit<Consent, 'necessary'>): Consent {
  const full: Consent = { necessary: true, ...consent }
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(full))
  } catch {
    /* private browsing */
  }
  syncTags(full)
  if (full.analytics) trackPageView()
  return full
}

/* --------------------------------------------------------------------------
   Attribution (first touch within the browsing session)
   -------------------------------------------------------------------------- */
export function captureAttribution(): Params {
  const url = new URL(window.location.href)
  const found: Params = {}
  for (const key of ATTR_PARAMS) {
    const v = url.searchParams.get(key)
    if (v) found[key] = v.slice(0, 200)
  }
  let stored: Params = {}
  try {
    stored = JSON.parse(sessionStorage.getItem(ATTR_KEY) || '{}')
  } catch {
    stored = {}
  }
  const merged = { ...found, ...stored }
  try {
    sessionStorage.setItem(ATTR_KEY, JSON.stringify(merged))
  } catch {
    /* ignore */
  }
  return merged
}

export function getAttribution(): Params {
  try {
    return JSON.parse(sessionStorage.getItem(ATTR_KEY) || '{}')
  } catch {
    return {}
  }
}

/* --------------------------------------------------------------------------
   Tag bootstrap (called on consent, and on page load if consent exists)
   -------------------------------------------------------------------------- */
export function syncTags(consent: Consent) {
  const win = w()
  win.dataLayer = win.dataLayer || []

  if (consent.analytics) {
    if (CONFIG.gtmId) {
      win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
      loadScript('aurel-gtm', `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(CONFIG.gtmId)}`)
    }
    if (CONFIG.gaId) {
      loadScript('aurel-ga', `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(CONFIG.gaId)}`, () => {
        win.gtag?.('js', new Date())
        win.gtag?.('config', CONFIG.gaId, { send_page_view: false, anonymize_ip: true })
        if (CONFIG.adsId) win.gtag?.('config', CONFIG.adsId)
        win.gtag?.('event', 'page_view', {
          page_location: window.location.href,
          page_title: document.title,
          ...getAttribution(),
        })
      })
    }
  }

  if (consent.marketing) {
    if (CONFIG.metaPixelId && !win.fbq) {
      const fbq = ((...args: unknown[]) => {
        if (fbq.queue) fbq.queue.push(args)
      }) as NonNullable<TagWindow['fbq']>
      fbq.queue = []
      fbq.loaded = true
      fbq.version = '2.0'
      win.fbq = fbq
      loadScript('aurel-meta-pixel', 'https://connect.facebook.net/en_US/fbevents.js', () => {
        win.fbq?.('init', CONFIG.metaPixelId)
        win.fbq?.('track', 'PageView')
      })
    } else if (CONFIG.metaPixelId) {
      win.fbq?.('track', 'PageView')
    }

    if (CONFIG.linkedinPartnerId) {
      win._linkedin_partner_id = CONFIG.linkedinPartnerId
      win._linkedin_data_partner_ids = win._linkedin_data_partner_ids || []
      if (!win._linkedin_data_partner_ids.includes(CONFIG.linkedinPartnerId)) {
        win._linkedin_data_partner_ids.push(CONFIG.linkedinPartnerId)
      }
      loadScript('aurel-linkedin-insight', 'https://snap.licdn.com/li.lms-analytics/insight.min.js')
    }

    if (CONFIG.tiktokPixelId) {
      loadScript('aurel-tiktok-pixel', 'https://analytics.tiktok.com/i18n/pixel/events.js', () => {
        win.ttq?.load?.(CONFIG.tiktokPixelId)
      })
    }
  }
}

/* --------------------------------------------------------------------------
   Events
   -------------------------------------------------------------------------- */
const has = (category: 'analytics' | 'marketing') => {
  const c = readConsent()
  return Boolean(c?.[category])
}

/** Active UI language (fr default, en, de) read from <html lang> */
const language = () => document.documentElement.lang || 'fr'

export function trackPageView() {
  const attr = getAttribution()
  w().dataLayer?.push({ event: 'page_view', language: language(), ...attr })
  if (has('analytics')) {
    w().gtag?.('event', 'page_view', {
      page_location: window.location.href,
      page_title: document.title,
      language: language(),
      ...attr,
    })
  }
}

export function trackEvent(name: string, params: Params = {}) {
  const payload = { ...params, ...getAttribution() }
  w().dataLayer?.push({ event: name, ...payload })
  if (has('analytics')) w().gtag?.('event', name, payload)
}

export function trackCTA(label: string, destination: string) {
  trackEvent('cta_click', { cta_label: label, cta_destination: destination })
}

export function trackServiceView(title: string) {
  trackEvent('view_content', { content_type: 'service', content_name: title })
}

export type LeadDetails = {
  need?: string
  budget?: string
  value?: number
  form?: string
}

/** Conversion event fired when the contact enquiry is submitted */
export function trackLead(details: LeadDetails = {}) {
  const attr = getAttribution()
  const payload = {
    form: details.form || 'Demande de financement',
    need: details.need || '',
    budget: details.budget || '',
    currency: 'CHF',
    language: language(),
    ...(typeof details.value === 'number' ? { value: details.value } : {}),
    ...attr,
  }

  w().dataLayer?.push({ event: 'generate_lead', ...payload })

  if (has('analytics')) {
    w().gtag?.('event', 'generate_lead', payload)
    if (CONFIG.adsId && CONFIG.adsConversionLabel) {
      w().gtag?.('event', 'conversion', {
        send_to: `${CONFIG.adsId}/${CONFIG.adsConversionLabel}`,
        value: details.value ?? 1,
        currency: 'CHF',
        ...attr,
      })
    }
  }

  if (has('marketing')) {
    w().fbq?.('track', 'Lead', {
      content_name: payload.form,
      content_category: payload.need,
      currency: 'CHF',
      ...(typeof details.value === 'number' ? { value: details.value } : {}),
      ...attr,
    })
    if (CONFIG.linkedinConversionId) w().lintrk?.('track', { conversion_id: CONFIG.linkedinConversionId })
    w().ttq?.track?.('Contact', { content_name: payload.form, ...attr })
  }
}

/** Optional scroll-depth engagement signal (once per threshold) */
export function initScrollTracking() {
  if (!has('analytics')) return
  const marks = [25, 50, 75, 90]
  const seen = new Set<number>()
  const onScroll = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight
    if (scrollable <= 0) return
    const pct = Math.round((window.scrollY / scrollable) * 100)
    for (const m of marks) {
      if (pct >= m && !seen.has(m)) {
        seen.add(m)
        trackEvent('scroll_depth', { percent_scrolled: m })
      }
    }
    if (seen.size === marks.length) window.removeEventListener('scroll', onScroll, { passive: true } as EventListenerOptions)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}
