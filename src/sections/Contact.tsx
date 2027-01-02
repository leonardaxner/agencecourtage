/* ==========================================================================
   Contact — Aurel (Courtage en crédit & financement)
   Big invitation on the left with studio details; enquiry form with
   selectable chips on the right (handled in the page, no backend needed).
   100% self-contained.
   Needs: only React 18 + Tailwind CSS. Fonts load from Google Fonts (no npm package).
   ========================================================================== */
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { trackLead } from '../lib/analytics'
import { useI18n } from '../i18n'

const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&display=swap'

function useContactCopy() {
  const { t } = useI18n()
  const c = t.contact
  return { c, ROOMS: c.needs, BUDGETS: c.budgets, DETAILS: c.details }
}

const FRAME_H = 840

/* --------------------------------------------------------------------------
   Form
   -------------------------------------------------------------------------- */
function Chips({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-[8px]">
      {items.map((it) => {
        const on = it === value
        return (
          <button
            type="button"
            key={it}
            onClick={() => onChange(on ? '' : it)}
            className={`rounded-full border px-[14px] py-[8px] text-[14px] transition-all duration-300 ${
              on ? 'border-[#B5522E] bg-[#B5522E] text-[#F7F2EF]' : 'border-[#1D1B17]/15 text-[#1D1B17]/75 hover:border-[#1D1B17]/40'
            }`}
          >
            {it}
          </button>
        )
      })}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-[14px] font-medium text-[#1D1B17]/60">{label}</span>
      {children}
    </label>
  )
}

const inputCls =
  'mt-[8px] w-full border-b border-[#1D1B17]/15 bg-transparent pb-[10px] text-[17px] text-[#1D1B17] outline-none transition-colors placeholder:text-[#1D1B17]/30 focus:border-[#B5522E]'

function EnquiryForm({ mobile }: { mobile?: boolean }) {
  const { c, ROOMS, BUDGETS } = useContactCopy()
  const [room, setRoom] = useState(ROOMS[0])
  const [budget, setBudget] = useState('')
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    trackLead({ need: room, budget, form: 'Demande de financement' })
    setSent(true)
  }
  return (
    <div className={`relative overflow-hidden rounded-[26px] bg-[#FAF8F4] shadow-[0_40px_80px_-50px_rgba(29,26,23,0.5)] ${mobile ? 'p-[22px]' : 'p-[36px]'}`}>
      <form
        onSubmit={submit}
        className="grid gap-[26px]"
        style={{ opacity: sent ? 0 : 1, transform: sent ? 'translateY(-16px)' : 'none', transition: 'all 600ms cubic-bezier(0.16,1,0.3,1)' }}
      >
        <div className={`grid gap-[24px] ${mobile ? '' : 'grid-cols-2'}`}>
          <Field label={c.nameLabel}>
            <input required className={inputCls} placeholder={c.namePlaceholder} />
          </Field>
          <Field label={c.emailLabel}>
            <input required type="email" className={inputCls} placeholder={c.emailPlaceholder} />
          </Field>
        </div>
        <div>
          <p className="mb-[10px] text-[14px] font-medium text-[#1D1B17]/60">{c.needLabel}</p>
          <Chips items={ROOMS} value={room} onChange={setRoom} />
        </div>
        <div>
          <p className="mb-[10px] text-[14px] font-medium text-[#1D1B17]/60">{c.budgetLabel}</p>
          <Chips items={BUDGETS} value={budget} onChange={setBudget} />
        </div>
        <Field label={c.messageLabel}>
          <textarea rows={3} className={`${inputCls} resize-none`} placeholder={c.messagePlaceholder} />
        </Field>
        <div className={`flex items-center gap-[18px] ${mobile ? 'flex-col items-stretch' : ''}`}>
          <button
            type="submit"
            className="group relative inline-flex h-[56px] items-center justify-center overflow-hidden rounded-full bg-[#1D1B17] px-[30px] text-[16px] font-medium text-[#F7F2EF] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-[3px] hover:shadow-[0_14px_30px_-12px_rgba(29,26,23,0.5)] active:scale-[0.97]"
          >
            <span className="absolute inset-0 origin-left scale-x-0 bg-[#B5522E] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
            <span className="relative block h-[1.3em] overflow-hidden leading-[1.3em]">
              <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">{c.submit}</span>
              <span className="absolute left-0 top-full block w-full text-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
                {c.submit}
              </span>
            </span>
          </button>
          <p className="text-[13px] leading-[1.4] text-[#1D1B17]/50">{c.note}</p>
        </div>
      </form>
      <div
        className="absolute inset-0 flex flex-col items-center justify-center p-[36px] text-center"
        style={{ opacity: sent ? 1 : 0, pointerEvents: sent ? 'auto' : 'none', transform: sent ? 'none' : 'translateY(16px)', transition: 'all 700ms cubic-bezier(0.16,1,0.3,1) 150ms' }}
      >
        <p className="text-[40px] font-semibold tracking-[-0.03em] text-[#1D1B17]">{c.successTitle}</p>
        <p className="mt-[12px] max-w-[360px] text-[17px] leading-[1.5] text-[#1D1B17]/70">
          {c.successText}
        </p>
        <button onClick={() => setSent(false)} className="mt-[20px] text-[14px] font-semibold underline underline-offset-4">
          {c.sendAnother}
        </button>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Desktop artboard (1600 × 840)
   -------------------------------------------------------------------------- */
function ContactDesktop() {
  const { c, DETAILS } = useContactCopy()
  return (
    <Artboard id="contact" height={FRAME_H} className="bg-[#EAE3D9]">
      <Reveal style={at(80, 104)}>
        <Label>{c.label}</Label>
      </Reveal>

      <Reveal delay={120} style={at(80, 150, 720)}>
        <h2 className="text-[104px] font-medium leading-[0.98] tracking-[-0.045em]">
          {c.heading1}
          <br />
          {c.heading2Plain}<span className="text-[#B5522E]">{c.heading2Accent}</span>
        </h2>
      </Reveal>
      <Reveal delay={220} style={at(80, 410, 520)}>
        <p className="text-[19px] leading-[1.55] text-[#1D1B17]/70">
          {c.intro}
        </p>
      </Reveal>
      <div className="absolute grid grid-cols-2 gap-x-[40px] gap-y-[28px]" style={at(80, 560, 640)}>
        {DETAILS.map((d, i) => (
          <Reveal key={d.k} delay={i * 80}>
            <p className="text-[14px] font-medium text-[#1D1B17]/50">{d.k}</p>
            <p className="mt-[6px] text-[18px] font-medium tracking-[-0.01em]">{d.v}</p>
          </Reveal>
        ))}
      </div>

      <Reveal delay={200} style={at(880, 110, 640)}>
        <EnquiryForm />
      </Reveal>
    </Artboard>
  )
}

/* --------------------------------------------------------------------------
   Mobile
   -------------------------------------------------------------------------- */
function ContactMobile() {
  const { c, DETAILS } = useContactCopy()
  return (
    <section id="contact" className="bg-[#EAE3D9] px-[20px] pb-[64px] pt-[64px] md:px-[40px] md:pb-[88px] md:pt-[88px]">
      <div className="mx-auto max-w-[680px]">
        <Reveal>
          <Label>{c.label}</Label>
          <h2 className="mt-[16px] text-[50px] font-medium leading-[1] tracking-[-0.045em]">
            {c.heading1} {c.heading2Plain}<span className="text-[#B5522E]">{c.heading2Accent}</span>
          </h2>
          <p className="mt-[16px] text-[16px] leading-[1.55] text-[#1D1B17]/70">
            {c.intro}
          </p>
        </Reveal>
        <Reveal delay={120} className="mt-[28px]">
          <EnquiryForm mobile />
        </Reveal>
        <div className="mt-[32px] grid grid-cols-2 gap-[20px]">
          {DETAILS.map((d) => (
            <div key={d.k}>
              <p className="text-[13px] font-medium text-[#1D1B17]/50">{d.k}</p>
              <p className="mt-[4px] text-[15px] font-medium">{d.v}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Contact() {
  return <Responsive desktop={<ContactDesktop />} mobile={<ContactMobile />} />
}

/* ==========================================================================
   Section-local helpers — kept in this file so the section is 100% self-contained
   ========================================================================== */
const DESIGN_W = 1600

function prefersReduced() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
function useViewport() {
  const read = () =>
    typeof window === 'undefined' ? { w: DESIGN_W, h: 900 } : { w: document.documentElement.clientWidth, h: window.innerHeight }
  const [v, setV] = useState(read)
  useEffect(() => {
    const on = () => setV((p) => {
      const n = read()
      // ignore tiny height changes from mobile address bars so nothing jumps while scrolling
      if (n.w === p.w && Math.abs(n.h - p.h) < 120 && n.w < 768) return p
      return n.w === p.w && n.h === p.h ? p : n
    })
    on()
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return v
}
function useIsDesktop() {
  return useViewport().w >= 1024
}
function at(left: number, top: number, width?: number, height?: number): CSSProperties {
  return { position: 'absolute', left, top, width, height }
}
function useGoogleFonts() {
  useEffect(() => {
    if (document.querySelector(`link[href="${FONT_URL}"]`)) return
    const l = document.createElement('link')
    l.rel = 'stylesheet'
    l.href = FONT_URL
    document.head.appendChild(l)
  }, [])
}
function Responsive({ desktop, mobile }: { desktop: ReactNode; mobile: ReactNode }) {
  useGoogleFonts()
  const isDesktop = useIsDesktop()
  return <div className="font-['Inter_Tight',sans-serif] text-[#1D1B17] antialiased">{isDesktop ? desktop : mobile}</div>
}

function useDesignScale() {
  return useViewport().w / DESIGN_W
}

function Artboard({ id, height, children, className = '', as = 'section' }: { id?: string; height: number; children: ReactNode; className?: string; as?: 'section' | 'footer' }) {
  const s = useDesignScale()
  const Tag = as
  return (
    <Tag id={id} className={`relative w-full ${className}`} style={{ height: height * s, overflowX: 'clip' }}>
      <div className="absolute left-0 top-0" style={{ width: DESIGN_W, height, transform: `scale(${s})`, transformOrigin: 'top left' }}>
        {children}
      </div>
    </Tag>
  )
}

/** Shows when 15% is visible, resets only once fully out of view (no flicker at the edges) */
function useInView(ref: React.RefObject<Element>) {
  const [v, setV] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.15) setV(true)
        else if (!e.isIntersecting) setV(false)
      },
      { threshold: [0, 0.15] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return v
}

/** The observed wrapper never moves; only the inner layer animates, so nothing can jitter at the viewport edge */
function Reveal({ children, delay = 0, className = '', style }: { children: ReactNode; delay?: number; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref)
  const on = seen || prefersReduced()
  const ease = 'cubic-bezier(0.16,1,0.3,1)'
  return (
    <div ref={ref} className={className} style={style}>
      <div
        style={{
          height: '100%',
          opacity: on ? 1 : 0,
          transform: on ? 'none' : 'translateY(48px) scale(0.97)',
          filter: on ? 'none' : 'blur(10px)',
          transition: `opacity 1000ms ${ease} ${delay}ms, transform 1100ms ${ease} ${delay}ms, filter 1000ms ${ease} ${delay}ms`,
        }}
      >
        {children}
      </div>
    </div>
  )
}

function Label({ children, tone = 'ink', className = '' }: { children: ReactNode; tone?: 'ink' | 'light'; className?: string }) {
  return (
    <p className={`flex items-center gap-[10px] text-[15px] font-medium ${tone === 'light' ? 'text-[#EFE9E0]/70' : 'text-[#1D1B17]/70'} ${className}`}>
      <span className="h-[7px] w-[7px] rounded-full bg-[#B5522E]" />
      {children}
    </p>
  )
}
