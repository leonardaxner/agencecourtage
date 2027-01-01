/* ==========================================================================
   Clients — Aurel (Courtage en crédit & financement)
   Dark band: who the studio works for, a grid of client marks and four
   numbers that count up when they come into view.
   100% self-contained.
   Needs: only React 18 + Tailwind CSS. Fonts load from Google Fonts (no npm package).
   ========================================================================== */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Allura&family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@400;500;600;700&display=swap'

const LINE_1 = 'Particuliers, entreprises et investisseurs.'
const LINE_2 = 'La plupart arrivent par recommandation.'
const NOTE = 'Nous accompagnons une quarantaine de dossiers par an, afin que chaque demande soit suivie personnellement de la première étude à la signature.'

type Logo = { name: string; style: 'script' | 'serif' | 'caps' | 'round'; mark?: 'arch' | 'ring' | 'leaf' | 'grid' }
const LOGOS: Logo[] = [
  { name: 'Banque Valdun', style: 'serif', mark: 'arch' },
  { name: 'NORDKAPITAL', style: 'caps' },
  { name: 'caisse alpina', style: 'round', mark: 'leaf' },
  { name: 'Maison Lampert', style: 'script' },
  { name: 'Banque Sélène', style: 'serif', mark: 'grid' },
  { name: 'meridian credit', style: 'round', mark: 'ring' },
  { name: 'EUROFUND', style: 'caps', mark: 'arch' },
  { name: 'Ländner Bank', style: 'serif' },
]

const STATS = [
  { n: 850, suffix: '+', label: 'Dossiers aboutis' },
  { n: 42, suffix: '', label: 'Établissements partenaires' },
  { n: 12, suffix: '', label: 'Années d’expérience' },
  { n: 5, suffix: ' j', label: 'Pour une première étude' },
]

const FRAME_H = 880

/* --------------------------------------------------------------------------
   Pieces
   -------------------------------------------------------------------------- */
function LogoMark({ mark }: { mark?: Logo['mark'] }) {
  if (!mark) return null
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 }
  return (
    <svg viewBox="0 0 24 24" className="h-[1.1em] w-[1.1em] shrink-0" aria-hidden>
      {mark === 'arch' && <path d="M5 21V11a7 7 0 0 1 14 0v10M9 21v-8a3 3 0 0 1 6 0v8" {...common} />}
      {mark === 'ring' && (
        <>
          <circle cx="12" cy="12" r="8" {...common} />
          <circle cx="12" cy="12" r="3.5" {...common} />
        </>
      )}
      {mark === 'leaf' && <path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14Zm0 0 8-8" {...common} />}
      {mark === 'grid' && <path d="M4 4h16v16H4zM4 12h16M12 4v16" {...common} />}
    </svg>
  )
}

function LogoCell({ logo }: { logo: Logo }) {
  const type = {
    script: "font-['Allura',cursive] text-[1.75em] leading-none",
    serif: "font-['Instrument_Serif',serif] italic text-[1.35em] tracking-[-0.01em]",
    caps: 'font-semibold tracking-[0.22em] text-[0.95em]',
    round: 'font-semibold tracking-[-0.04em] text-[1.25em]',
  }[logo.style]
  return (
    <div className="group relative flex h-full items-center justify-center overflow-hidden text-[#EFE8E0]/70 transition-colors duration-500 hover:text-[#E17A53]">
      <span className="absolute inset-0 origin-bottom scale-y-0 bg-[#EFE8E0]/[0.04] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100" />
      <span className={`relative flex items-center gap-[8px] whitespace-nowrap transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[3px] ${type}`}>
        <LogoMark mark={logo.mark} />
        {logo.name}
      </span>
    </div>
  )
}

function CountUp({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref)
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!seen) {
      setV(0)
      return
    }
    if (prefersReduced()) {
      setV(to)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1700)
      setV(Math.round(to * (1 - Math.pow(2, -10 * p))))
      if (p < 1) raf = requestAnimationFrame(tick)
      else setV(to)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, to])
  return (
    <span ref={ref} className="tabular-nums">
      {v}
      {suffix}
    </span>
  )
}

/* --------------------------------------------------------------------------
   Desktop artboard (1600 × 880)
   -------------------------------------------------------------------------- */
function ClientsDesktop() {
  return (
    <Artboard height={FRAME_H} className="bg-[#171513] text-[#EFE8E0]">
      <Reveal style={at(80, 104)}>
        <Label tone="light">Notre réseau</Label>
      </Reveal>
      <Reveal delay={100} style={at(80, 150, 1040)}>
        <h2 className="text-[46px] font-medium leading-[1.15] tracking-[-0.03em]">
          {LINE_1}
          <br />
          <span className="text-[#EFE8E0]/45">{LINE_2}</span>
        </h2>
      </Reveal>
      <Reveal delay={220} style={at(1140, 166, 380)}>
        <p className="text-[18px] leading-[1.55] text-[#EFE8E0]/65">{NOTE}</p>
      </Reveal>

      <div className="absolute grid grid-cols-4 border-l border-t border-[#EFE8E0]/10" style={at(80, 360, 1440, 260)}>
        {LOGOS.map((l, i) => (
          <Reveal key={l.name} delay={i * 60} className="h-[130px] border-b border-r border-[#EFE8E0]/10 text-[20px]">
            <LogoCell logo={l} />
          </Reveal>
        ))}
      </div>

      <div className="absolute grid grid-cols-4" style={at(80, 680, 1440)}>
        {STATS.map((s, i) => (
          <Reveal key={s.label} delay={120 + i * 100} className={`pl-[28px] ${i ? 'border-l border-[#EFE8E0]/10' : ''}`}>
            <span className="mb-[18px] block h-[3px] w-[28px] bg-[#B4522E]" />
            <p className="text-[72px] font-medium leading-[0.9] tracking-[-0.04em]">
              <CountUp to={s.n} suffix={s.suffix} />
            </p>
            <p className="mt-[14px] text-[16px] text-[#EFE8E0]/65">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </Artboard>
  )
}

/* --------------------------------------------------------------------------
   Mobile & tablet
   -------------------------------------------------------------------------- */
function ClientsMobile() {
  return (
    <section className="bg-[#171513] text-[#EFE8E0]">
      <div className="mx-auto max-w-[760px] px-[20px] pb-[64px] pt-[64px] md:px-[40px] md:pb-[88px] md:pt-[88px]">
        <Reveal>
          <Label tone="light">Notre réseau</Label>
          <h2 className="mt-[18px] text-[32px] font-medium leading-[1.1] tracking-[-0.03em] md:text-[46px]">
            {LINE_1} <span className="text-[#EFE8E0]/45">{LINE_2}</span>
          </h2>
          <p className="mt-[16px] text-[16px] leading-[1.55] text-[#EFE8E0]/65 md:max-w-[480px]">{NOTE}</p>
        </Reveal>
        <div className="mt-[32px] grid grid-cols-2 border-l border-t border-[#EFE8E0]/10 md:grid-cols-4">
          {LOGOS.map((l, i) => (
            <Reveal key={l.name} delay={i * 50} className="h-[88px] border-b border-r border-[#EFE8E0]/10 text-[15px]">
              <LogoCell logo={l} />
            </Reveal>
          ))}
        </div>
        <div className="mt-[40px] grid grid-cols-2 gap-y-[30px] md:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 90} className={`pl-[16px] ${i % 2 ? 'border-l border-[#EFE8E0]/10' : ''} md:border-l md:border-[#EFE8E0]/10`}>
              <span className="mb-[12px] block h-[3px] w-[22px] bg-[#B4522E]" />
              <p className="text-[44px] font-medium leading-[0.95] tracking-[-0.04em]">
                <CountUp to={s.n} suffix={s.suffix} />
              </p>
              <p className="mt-[8px] text-[14px] text-[#EFE8E0]/65">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Clients() {
  return <Responsive desktop={<ClientsDesktop />} mobile={<ClientsMobile />} />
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
  return <div className="font-['Inter_Tight',sans-serif] text-[#1C1B17] antialiased">{isDesktop ? desktop : mobile}</div>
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
    <p className={`flex items-center gap-[10px] text-[15px] font-medium ${tone === 'light' ? 'text-[#EFE8E0]/70' : 'text-[#1C1B17]/70'} ${className}`}>
      <span className="h-[7px] w-[7px] rounded-full bg-[#B4522E]" />
      {children}
    </p>
  )
}
