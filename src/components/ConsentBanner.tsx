import { useEffect, useState, type FormEvent } from 'react'
import { useI18n } from '../i18n'
import { readConsent, saveConsent, type Consent } from '../lib/analytics'

const EASE = 'cubic-bezier(0.16,1,0.3,1)'

/** EEA / Liechtenstein consent gate: no analytics or ad pixel before opt-in. */
export default function ConsentBanner() {
  const { t } = useI18n()
  const c = t.consent
  const [consent, setConsent] = useState<Consent | null>(() => readConsent())
  const [visible, setVisible] = useState(() => !readConsent())
  const [detailed, setDetailed] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)

  useEffect(() => {
    const open = () => {
      const saved = readConsent()
      if (saved) {
        setAnalytics(saved.analytics)
        setMarketing(saved.marketing)
      }
      setVisible(true)
    }
    window.addEventListener('aurel:open-consent', open)
    return () => window.removeEventListener('aurel:open-consent', open)
  }, [])

  const decide = (a: boolean, m: boolean) => {
    const next = saveConsent({ analytics: a, marketing: m })
    setConsent(next)
    setAnalytics(a)
    setMarketing(m)
    setDetailed(false)
    setVisible(false)
    window.dispatchEvent(new Event('aurel:consent-updated'))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    decide(analytics, marketing)
  }

  return (
    <div
      className={`fixed bottom-[16px] left-1/2 z-[90] w-[min(calc(100vw-24px),860px)] -translate-x-1/2 font-['Inter_Tight',sans-serif] text-[#1D1B17] ${visible ? '' : 'pointer-events-none'}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateX(-50%) translateY(0)' : 'translateX(-50%) translateY(24px)',
        transition: `opacity 600ms ${EASE}, transform 600ms ${EASE}`,
      }}
      role="dialog"
      aria-label={c.dialogLabel}
      aria-hidden={!visible}
    >
      <div className="rounded-[20px] border border-[#1D1B17]/10 bg-[#F6F3EF]/95 p-[18px] shadow-[0_28px_70px_-24px_rgba(29,26,23,0.55)] backdrop-blur-md md:p-[22px]">
        <div className="flex items-center gap-[10px] text-[13px] font-semibold text-[#B5522E]">
          <span className="h-[7px] w-[7px] rounded-full bg-[#B5522E]" />
          {c.label}
        </div>
        <p className="mt-[8px] text-[14px] leading-[1.5] text-[#1D1B17]/75 md:text-[15px]">{c.text}</p>

        {detailed && (
          <form onSubmit={onSubmit} className="mt-[14px] grid gap-[10px] border-t border-[#1D1B17]/10 pt-[14px]">
            <label className="flex items-center justify-between gap-[12px] text-[14px]">
              <span>
                <strong className="font-medium">{c.analyticsTitle}</strong>
                <span className="block text-[12px] text-[#1D1B17]/55">{c.analyticsDesc}</span>
              </span>
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                className="h-[18px] w-[18px] shrink-0 accent-[#B5522E]"
              />
            </label>
            <label className="flex items-center justify-between gap-[12px] text-[14px]">
              <span>
                <strong className="font-medium">{c.marketingTitle}</strong>
                <span className="block text-[12px] text-[#1D1B17]/55">{c.marketingDesc}</span>
              </span>
              <input
                type="checkbox"
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
                className="h-[18px] w-[18px] shrink-0 accent-[#B5522E]"
              />
            </label>
            <div className="mt-[4px] flex flex-wrap items-center gap-[10px]">
              <button
                type="submit"
                className="h-[38px] rounded-full bg-[#B5522E] px-[18px] text-[13px] font-medium text-[#F6F3EF] transition-transform duration-500 hover:-translate-y-[2px]"
              >
                {c.save}
              </button>
              <button
                type="button"
                onClick={() => setDetailed(false)}
                className="text-[13px] font-medium underline underline-offset-4 text-[#1D1B17]/60"
              >
                {c.back}
              </button>
            </div>
          </form>
        )}

        {!detailed && (
          <div className="mt-[16px] flex flex-wrap items-center gap-[10px]">
            <button
              type="button"
              onClick={() => decide(true, true)}
              className="h-[42px] rounded-full bg-[#B5522E] px-[20px] text-[14px] font-medium text-[#F6F3EF] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-[2px] hover:shadow-[0_12px_26px_-12px_rgba(29,26,23,0.5)]"
            >
              {c.accept}
            </button>
            <button
              type="button"
              onClick={() => decide(false, false)}
              className="h-[42px] rounded-full border border-[#1D1B17]/20 px-[20px] text-[14px] font-medium text-[#1D1B17] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-[2px]"
            >
              {c.reject}
            </button>
            <button
              type="button"
              onClick={() => setDetailed(true)}
              className="px-[8px] text-[13px] font-medium text-[#1D1B17]/65 underline underline-offset-4 hover:text-[#B5522E]"
            >
              {c.customise}
            </button>
            {consent && <span className="ml-auto text-[12px] text-[#1D1B17]/45">{c.saved}</span>}
          </div>
        )}
      </div>
    </div>
  )
}
