/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string
  readonly VITE_GTM_ID?: string
  readonly VITE_GA_ID?: string
  readonly VITE_GOOGLE_ADS_ID?: string
  readonly VITE_GOOGLE_ADS_CONVERSION_LABEL?: string
  readonly VITE_META_PIXEL_ID?: string
  readonly VITE_LINKEDIN_PARTNER_ID?: string
  readonly VITE_LINKEDIN_CONVERSION_ID?: string
  readonly VITE_TIKTOK_PIXEL_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
