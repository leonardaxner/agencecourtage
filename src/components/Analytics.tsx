import { useEffect } from 'react'
import {
  captureAttribution,
  initScrollTracking,
  readConsent,
  syncTags,
  trackCTA,
  trackPageView,
} from '../lib/analytics'

/** Boots consent-safe tags and tracks CTA clicks across all template sections
    through a single delegated listener (no changes needed inside the sections). */
export default function Analytics() {
  useEffect(() => {
    captureAttribution()
    const consent = readConsent()
    if (consent) {
      syncTags(consent)
      trackPageView()
      initScrollTracking()
    }

    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null
      const hit = el?.closest<HTMLElement>(
        'a[href="#contact"], a[href="#services"], a[href="#projects"], header a[href="#top"], button[type="submit"]',
      )
      if (!hit) return
      const label = (hit.getAttribute('aria-label') || hit.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80)
      const destination = hit.getAttribute('href') || (hit.getAttribute('type') === 'submit' ? 'form-submit' : 'other')
      if (label) trackCTA(label, destination)
    }
    document.addEventListener('click', onClick)

    const onConsent = () => initScrollTracking()
    window.addEventListener('aurel:consent-updated', onConsent)

    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('aurel:consent-updated', onConsent)
    }
  }, [])
  return null
}
