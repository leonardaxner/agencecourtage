/* ==========================================================================
   Hero — Aurel (Courtage en crédit & financement)
   Loader (hand-written brand mark), fixed navbar, a full-screen header with a
   cursor "plaster smudge" reveal on the giant wordmark, and a smooth
   parallax exit as the next section comes up.
   100% self-contained.
   Needs: only React 18 + Tailwind CSS. Fonts load from Google Fonts (no npm package).
   ========================================================================== */
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { LOCALES, useI18n } from '../i18n'

const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Allura&family=Inter+Tight:wght@400;500;600;700&display=swap'

const IMG = {
  hero: '/images/hero.jpg',
  card: '/images/card.jpg',
}

const CLAY = '#B5522E'
const BONE = '#F3EEE9'

/* --------------------------------------------------------------------------
   Intro: loader first, then the header animates in
   -------------------------------------------------------------------------- */
function useIntro() {
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'done'>('loading')
  useEffect(() => {
    if (prefersReduced()) {
      setPhase('done')
      return
    }
    const t1 = window.setTimeout(() => setPhase('leaving'), 2900)
    const t2 = window.setTimeout(() => setPhase('done'), 3900)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])
  useEffect(() => {
    if (phase === 'done') return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    return () => {
      document.documentElement.style.overflow = prev
    }
  }, [phase])
  return phase
}

function Loader({ phase }: { phase: 'loading' | 'leaving' | 'done' }) {
  const { t } = useI18n()
  const [draw, setDraw] = useState(false)
  const [fill, setFill] = useState(false)
  useEffect(() => {
    let alive = true
    let started = false
    const go = () => {
      if (!alive || started) return
      started = true
      setDraw(true)
      window.setTimeout(() => alive && setFill(true), 1450)
    }
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    const t = window.setTimeout(go, 900)
    fonts?.load('120px Allura').then(() => window.setTimeout(go, 120))
    return () => {
      alive = false
      window.clearTimeout(t)
    }
  }, [])
  if (phase === 'done') return null
  const leaving = phase === 'leaving'
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F3EEE9]"
      style={{
        transform: leaving ? 'translate3d(0,-100%,0)' : 'none',
        borderBottomLeftRadius: leaving ? '50% 12%' : 0,
        borderBottomRightRadius: leaving ? '50% 12%' : 0,
        transition: 'transform 1000ms cubic-bezier(0.76,0,0.24,1), border-radius 1000ms cubic-bezier(0.76,0,0.24,1)',
      }}
    >
      <svg viewBox="0 0 600 220" className="w-[min(78vw,560px)]" aria-label={t.hero.loaderLabel}>
        <text
          x="300"
          y="150"
          textAnchor="middle"
          fontFamily="Allura, cursive"
          fontSize="190"
          fill={fill ? CLAY : 'transparent'}
          stroke={CLAY}
          strokeWidth="1.3"
          strokeDasharray="2200"
          style={{ strokeDashoffset: draw ? 0 : 2200, transition: 'stroke-dashoffset 1900ms cubic-bezier(0.65,0,0.35,1), fill 700ms ease' }}
        >
          {t.hero.loaderLabel}
        </text>
      </svg>
      <p
        className="mt-[2px] text-[15px] text-[#1D1B17]/60"
        style={{ opacity: fill ? 1 : 0, transform: fill ? 'none' : 'translateY(8px)', transition: 'all 700ms ease' }}
      >
        {t.hero.loaderSubtitle}
      </p>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Smudge reveal: the cursor leaves soft plaster patches and paints the
   wordmark clay where it passes (SVG mask, updated only while moving)
   -------------------------------------------------------------------------- */
type TrailPoint = { x: number; y: number; t: number }
const POOL = 26
const LIFE = 1500

function SmudgeWordmark({
  hostRef,
  viewW,
  viewH,
  fontSize,
  baseline,
  tracking,
  className = '',
  style,
}: {
  hostRef: React.RefObject<HTMLElement>
  viewW: number
  viewH: number
  fontSize: number
  baseline: number
  tracking: number
  className?: string
  style?: CSSProperties
}) {
  const uid = useId().replace(/:/g, '')
  const svgRef = useRef<SVGSVGElement>(null)
  const maskRefs = useRef<(SVGCircleElement | null)[]>([])
  const smokeRefs = useRef<(SVGCircleElement | null)[]>([])
  const trail = useRef<TrailPoint[]>([])
  const raf = useRef(0)

  const frame = useCallback(() => {
    const now = performance.now()
    trail.current = trail.current.filter((p) => now - p.t < LIFE)
    const pts = trail.current.slice(-POOL)
    for (let i = 0; i < POOL; i++) {
      const p = pts[i]
      const m = maskRefs.current[i]
      const s = smokeRefs.current[i]
      if (!p) {
        m?.setAttribute('r', '0')
        s?.setAttribute('r', '0')
        continue
      }
      const a = (now - p.t) / LIFE
      const grow = Math.min(1, a / 0.12)
      const fade = Math.pow(1 - a, 0.7)
      m?.setAttribute('cx', String(p.x))
      m?.setAttribute('cy', String(p.y))
      m?.setAttribute('r', String(120 * grow * fade))
      s?.setAttribute('cx', String(p.x))
      s?.setAttribute('cy', String(p.y))
      s?.setAttribute('r', String(150 * grow * (0.55 + 0.45 * fade)))
      s?.setAttribute('opacity', String(0.85 * fade))
    }
    raf.current = trail.current.length ? requestAnimationFrame(frame) : 0
  }, [])

  useEffect(() => {
    const host = hostRef.current
    if (!host || prefersReduced()) return
    const onMove = (e: PointerEvent) => {
      const svg = svgRef.current
      if (!svg) return
      const r = svg.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * viewW
      const y = ((e.clientY - r.top) / r.height) * viewH
      const last = trail.current[trail.current.length - 1]
      if (last && Math.hypot(last.x - x, last.y - y) < 14) return
      trail.current.push({ x, y, t: performance.now() })
      if (!raf.current) raf.current = requestAnimationFrame(frame)
    }
    host.addEventListener('pointermove', onMove)
    return () => {
      host.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf.current)
      raf.current = 0
    }
  }, [hostRef, frame, viewW, viewH])

  const textProps = {
    x: viewW / 2,
    y: baseline,
    textAnchor: 'middle' as const,
    fontFamily: "'Inter Tight', sans-serif",
    fontWeight: 700,
    fontSize,
    letterSpacing: tracking,
  }

  return (
    <svg ref={svgRef} viewBox={`0 0 ${viewW} ${viewH}`} className={`pointer-events-none select-none ${className}`} style={style} aria-hidden>
      <defs>
        <filter id={`sm-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="80" xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <mask id={`mk-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width={viewW} height={viewH}>
          <g filter={`url(#sm-${uid})`}>
            {Array.from({ length: POOL }).map((_, i) => (
              <circle key={i} ref={(el) => (maskRefs.current[i] = el)} r="0" fill="#fff" />
            ))}
          </g>
        </mask>
      </defs>
      <g filter={`url(#sm-${uid})`}>
        {Array.from({ length: POOL }).map((_, i) => (
          <circle key={i} ref={(el) => (smokeRefs.current[i] = el)} r="0" fill={BONE} />
        ))}
      </g>
      <text {...textProps} fill="#C4B8A8">
        AUREL
      </text>
      <text {...textProps} fill={CLAY} mask={`url(#mk-${uid})`}>
        AUREL
      </text>
    </svg>
  )
}

/* --------------------------------------------------------------------------
   Smooth exit: the header drifts up slower than the page and softens into a
   bone veil. Runs on the compositor, so it never shakes.
   -------------------------------------------------------------------------- */
function useHeroExit(
  section: React.RefObject<HTMLElement>,
  content: React.RefObject<HTMLElement>,
  bg: React.RefObject<HTMLElement>,
  veil: React.RefObject<HTMLElement>,
) {
  useViewAnim(content, section, [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,42%,0)' }], 'exit 0%', 'exit 100%')
  useViewAnim(bg, section, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }], 'exit 0%', 'exit 100%')
  useViewAnim(veil, section, [{ opacity: 0 }, { opacity: 0.7 }], 'exit 0%', 'exit 100%')
}

/* --------------------------------------------------------------------------
   Navbar (fixed, outside the artboard so position: fixed keeps working)
   -------------------------------------------------------------------------- */
/** scrolled: page moved past the top. hidden: user is scrolling down (nav slides away), shows again on scroll up */
function useNavState(menuOpen = false) {
  const [st, setSt] = useState({ scrolled: false, hidden: false })
  useEffect(() => {
    let last = window.scrollY
    let raf = 0
    const run = () => {
      const y = window.scrollY
      const dy = y - last
      setSt((p) => {
        const scrolled = y > 40
        let hidden = p.hidden
        if (y < 120) hidden = false
        else if (dy > 6) hidden = true
        else if (dy < -6) hidden = false
        if (Math.abs(dy) > 6 || y < 120) last = y
        return p.scrolled === scrolled && p.hidden === hidden ? p : { scrolled, hidden }
      })
    }
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(run)
    }
    run()
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
    }
  }, [])
  return { scrolled: st.scrolled, hidden: st.hidden && !menuOpen }
}

function goTo(e: React.MouseEvent, href: string) {
  if (!href.startsWith('#')) return
  const el = document.querySelector(href)
  if (!el) return
  e.preventDefault()
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const NAV_EASE = 'cubic-bezier(0.16,1,0.3,1)'

/** Compact FR / EN / DE switch, same pill language as the nav itself. */
function LangSwitch({ dark = false }: { dark?: boolean }) {
  const { locale, setLocale, t } = useI18n()
  return (
    <div
      className={`flex items-center gap-[2px] rounded-full border p-[3px] ${dark ? 'border-[#F3EEE9]/25' : 'border-[#1D1B17]/15'}`}
      role="group"
      aria-label={t.hero.langAria}
    >
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          className={`h-[26px] rounded-full px-[9px] text-[12px] font-semibold uppercase leading-none tracking-[0.06em] transition-colors duration-300 ${
            locale === l
              ? 'bg-[#1D1B17] text-[#F3EEE9]'
              : dark
                ? 'text-[#F3EEE9]/65 hover:text-[#F3EEE9]'
                : 'text-[#1D1B17]/55 hover:text-[#1D1B17]'
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  )
}

function DesktopNav({ show }: { show: boolean }) {
  const { t } = useI18n()
  const s = useDesignScale()
  const { scrolled, hidden } = useNavState()
  return (
    <header
      className="fixed left-1/2 top-0 z-50"
      style={{
        width: 1600,
        transform: `translateX(-50%) translateY(${hidden ? -130 : 0}%) scale(${Math.min(s, 1.15)})`,
        transformOrigin: 'top center',
        transition: `transform 700ms ${NAV_EASE}`,
      }}
    >
      <div
        className="mx-[24px] mt-[16px] flex h-[60px] items-center justify-between rounded-[18px] px-[20px]"
        style={{
          background: scrolled ? 'rgba(243,239,232,0.85)' : 'rgba(243,239,232,0)',
          backdropFilter: scrolled ? 'blur(14px)' : 'none',
          boxShadow: scrolled ? '0 10px 30px -18px rgba(29,26,23,0.35)' : 'none',
          opacity: show ? 1 : 0,
          transform: show ? 'none' : 'translateY(-24px)',
          transition: `opacity 900ms ${NAV_EASE}, transform 900ms ${NAV_EASE}, background 400ms ease, box-shadow 400ms ease`,
        }}
      >
        <a href="#top" onClick={(e) => goTo(e, '#top')} className="font-['Allura',cursive] text-[40px] leading-none text-[#1D1B17]">
          {t.hero.loaderLabel}
        </a>
        <nav aria-label={t.hero.navAriaDesktop} className="flex items-center gap-[32px]">
          {t.hero.nav.map((n) => (
            <a
              key={n.label}
              href={n.href}
              onClick={(e) => goTo(e, n.href)}
              className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-[2px] text-[15px] font-medium text-[#1D1B17] transition-[background-size] duration-500 hover:bg-[length:100%_1px]"
            >
              {n.label}
            </a>
          ))}
          <LangSwitch />
          <Button href="#contact" onClick={(e) => goTo(e, '#contact')} variant="clay" className="h-[42px] px-[20px] text-[14px]">
            {t.hero.cta}
          </Button>
        </nav>
      </div>
    </header>
  )
}

function MobileNav({ show }: { show: boolean }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const { scrolled, hidden } = useNavState(open)
  return (
    <header
      className="fixed inset-x-0 top-0 z-50 px-[12px] pt-[10px] md:px-[24px] md:pt-[16px]"
      style={{
        opacity: show ? 1 : 0,
        transform: hidden ? 'translateY(-130%)' : 'none',
        transition: `opacity 700ms ease, transform 600ms ${NAV_EASE}`,
      }}
    >
      <div
        className="rounded-[16px] px-[16px] transition-all duration-500"
        style={{ background: scrolled || open ? 'rgba(243,239,232,0.92)' : 'transparent', backdropFilter: scrolled || open ? 'blur(14px)' : 'none' }}
      >
        <div className="flex h-[52px] items-center justify-between md:h-[60px]">
          <a href="#top" onClick={(e) => goTo(e, '#top')} className="font-['Allura',cursive] text-[34px] leading-none md:text-[40px]">
            {t.hero.loaderLabel}
          </a>
          <div className="flex items-center gap-[8px]">
            <LangSwitch />
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label={t.hero.menuLabel}
              className="flex h-[38px] items-center gap-[8px] rounded-full bg-[#1D1B17] px-[14px] text-[13px] font-medium text-[#F3EEE9]"
            >
              <span className="relative block h-[8px] w-[14px]">
                <span className="absolute left-0 top-0 h-[1.5px] w-full bg-current transition-transform duration-300" style={{ transform: open ? 'translateY(3.25px) rotate(45deg)' : 'none' }} />
                <span className="absolute bottom-0 left-0 h-[1.5px] w-full bg-current transition-transform duration-300" style={{ transform: open ? 'translateY(-3.25px) rotate(-45deg)' : 'none' }} />
              </span>
              {open ? t.hero.close : t.hero.menu}
            </button>
          </div>
        </div>
        <div className="grid overflow-hidden transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
          <nav aria-label={t.hero.navAriaMobile} className="min-h-0">
            <div className="flex flex-col pb-[16px] pt-[4px]">
              {t.hero.nav.map((n) => (
                <a
                  key={n.label}
                  href={n.href}
                  onClick={(e) => {
                    setOpen(false)
                    goTo(e, n.href)
                  }}
                  className="border-t border-[#1D1B17]/10 py-[12px] text-[22px] font-medium tracking-[-0.02em]"
                >
                  {n.label}
                </a>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}

/* --------------------------------------------------------------------------
   Pieces
   -------------------------------------------------------------------------- */
function Words({ text, show, delay = 0, highlight = [] as string[] }: { text: string; show: boolean; delay?: number; highlight?: string[] }) {
  return (
    <>
      {text.split(' ').map((w, i) => {
        const hl = highlight.includes(w)
        return (
          <span key={i} className="inline-block overflow-hidden pb-[0.06em] align-top">
            <span
              className={`inline-block ${hl ? 'bg-[#B5522E] px-[0.12em] text-[#F6F3EF]' : ''}`}
              style={{ transform: show ? 'none' : 'translateY(110%)', transition: `transform 1100ms cubic-bezier(0.16,1,0.3,1) ${delay + i * 70}ms` }}
            >
              {w}
            </span>
            {' '}
          </span>
        )
      })}
    </>
  )
}

function Fade({ show, delay = 0, children, className = '', style }: { show: boolean; delay?: number; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={className}
      style={{
        ...style,
        opacity: show ? 1 : 0,
        transform: show ? 'none' : 'translateY(28px)',
        transition: `opacity 1000ms cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 1000ms cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

function StudioCard({ mobile }: { mobile?: boolean }) {
  const { t } = useI18n()
  return (
    <div className={`group flex gap-[14px] rounded-[20px] bg-[#F6F3EF]/85 p-[10px] shadow-[0_24px_60px_-30px_rgba(29,26,23,0.45)] backdrop-blur-md ${mobile ? 'flex-col' : ''}`}>
      <div className={`relative shrink-0 overflow-hidden rounded-[14px] ${mobile ? 'h-[160px] w-full' : 'h-[176px] w-[200px]'}`}>
        <img
          src={IMG.card}
          alt={t.hero.cardAlt}
          className="h-full w-full object-cover object-[50%_60%] transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
      </div>
      <div className={`flex flex-1 flex-col ${mobile ? 'px-[6px] pb-[6px]' : 'py-[6px] pr-[6px]'}`}>
        <p className="text-[13px] font-semibold text-[#B5522E]">{t.hero.cardEyebrow}</p>
        <p className="mt-[6px] text-[15px] font-medium leading-[1.4] text-[#1D1B17]">{t.hero.cardText}</p>
        <Button href="#contact" onClick={(e) => goTo(e, '#contact')} variant="clay" className={`h-[44px] w-full text-[15px] ${mobile ? 'mt-[14px]' : 'mt-auto'}`}>
          {t.hero.cardCta}
        </Button>
      </div>
    </div>
  )
}

function Facts({ items, show, delay, align = 'left' }: { items: string[]; show: boolean; delay: number; align?: 'left' | 'right' }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-[18px] gap-y-[6px] ${align === 'right' ? 'justify-end' : ''}`}>
      {items.map((f, i) => (
        <Fade key={f} show={show} delay={delay + i * 80} className="flex items-center gap-[18px]">
          {i > 0 && <span className="h-[4px] w-[4px] rounded-full bg-[#B5522E]" />}
          <span className="whitespace-nowrap text-[15px] font-medium text-[#1D1B17]/70">{f}</span>
        </Fade>
      ))}
    </div>
  )
}


/* --------------------------------------------------------------------------
   Desktop: always exactly one screen tall. Content is drawn on a 1600-wide
   board scaled to fit; the wordmark sits at the top, the story at the bottom.
   -------------------------------------------------------------------------- */
function HeroDesktop({ show }: { show: boolean }) {
  const { t } = useI18n()
  const HEADLINE_1 = t.hero.headline1
  const HEADLINE_2 = t.hero.headline2
  const INTRO = t.hero.intro
  const { w, h } = useViewport()
  const s = Math.min(w / 1600, h / 860)
  const W = w / s
  const H = h / s
  const section = useRef<HTMLElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const bg = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  useHeroExit(section, content, bg, veil)

  return (
    <section id="top" ref={section} className="relative w-full overflow-hidden bg-[#F3EEE9]" style={{ height: h }}>
      <div ref={content} className="absolute inset-0">
        <div ref={bg} className="absolute inset-0 overflow-hidden">
          <img
            src={IMG.hero}
            alt={t.hero.heroAlt}
            className="h-full w-full object-cover object-[50%_55%]"
            style={{ transform: show ? 'scale(1)' : 'scale(1.12)', transition: 'transform 2200ms cubic-bezier(0.16,1,0.3,1)' }}
          />
          <div className="absolute inset-0 bg-[#D9C1A0] opacity-[0.3] mix-blend-multiply" />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(243,239,232,0.94)_0%,rgba(243,239,232,0.6)_34%,rgba(243,239,232,0)_52%,rgba(243,239,232,0.35)_66%,rgba(243,239,232,0.93)_88%,rgba(243,239,232,0.97)_100%)]" />

        <div className="absolute left-0 top-0" style={{ width: W, height: H, transform: `scale(${s})`, transformOrigin: 'top left' }}>
          <SmudgeWordmark
            hostRef={section}
            viewW={W}
            viewH={H}
            fontSize={420}
            baseline={410}
            tracking={-16}
            className="absolute inset-0 h-full w-full"
            style={{
              clipPath: show ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)',
              transform: show ? 'none' : 'translateY(-60px)',
              transition: 'clip-path 1400ms cubic-bezier(0.16,1,0.3,1) 200ms, transform 1400ms cubic-bezier(0.16,1,0.3,1) 200ms',
            }}
          />

          <h1 className="absolute text-[58px] font-semibold leading-[1.04] tracking-[-0.03em] text-[#1D1B17]" style={at(40, H - 392, 820)}>
            <span className="block">
              <Words text={HEADLINE_1} show={show} delay={250} />
            </span>
            <span className="block text-[#B5522E]">
              <Words text={HEADLINE_2} show={show} delay={480} />
            </span>
          </h1>
          <Fade show={show} delay={650} style={at(40, H - 252, 470)}>
            <p className="text-[17px] leading-[1.55] text-[#1D1B17]/75">{INTRO}</p>
            <a
              href="#projects"
              onClick={(e) => goTo(e, '#projects')}
              className="group mt-[16px] inline-flex items-center gap-[10px] bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-[3px] text-[15px] font-semibold text-[#1D1B17] transition-[background-size] duration-500 hover:bg-[length:100%_1px]"
            >
              {t.hero.discover}
              <ArrowIcon className="h-[14px] w-[14px] transition-transform duration-500 group-hover:-rotate-45 group-hover:translate-x-[3px]" />
            </a>
          </Fade>

          <Fade show={show} delay={760} style={at(W - 580, H - 300, 540)}>
            <StudioCard />
          </Fade>

          <div className="absolute flex items-center justify-between border-t border-[#1D1B17]/10 pt-[14px]" style={at(40, H - 62, W - 80)}>
            <Facts items={t.hero.factsLeft} show={show} delay={900} />
            <Facts items={t.hero.factsRight} show={show} delay={1000} align="right" />
          </div>
        </div>
      </div>
      <div ref={veil} className="pointer-events-none absolute inset-0 bg-[#F3EEE9] opacity-0" />
    </section>
  )
}

/* --------------------------------------------------------------------------
   Mobile & tablet
   -------------------------------------------------------------------------- */
function HeroMobile({ show }: { show: boolean }) {
  const { t } = useI18n()
  const HEADLINE_1 = t.hero.headline1
  const HEADLINE_2 = t.hero.headline2
  const INTRO = t.hero.intro
  const { w, h } = useViewport()
  const section = useRef<HTMLElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const bg = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  useHeroExit(section, content, bg, veil)
  const H = Math.max(h, 720)
  const fs = w * 0.27
  return (
    <section id="top" ref={section} className="relative w-full overflow-hidden bg-[#F3EEE9]" style={{ minHeight: H }}>
      <div ref={content} className="relative flex flex-col" style={{ minHeight: H }}>
        <div ref={bg} className="absolute inset-0 overflow-hidden">
          <img src={IMG.hero} alt={t.hero.heroAltMobile} className="h-full w-full object-cover object-[62%_50%]" />
          <div className="absolute inset-0 bg-[#D9C1A0] opacity-[0.3] mix-blend-multiply" />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(243,239,232,0.95)_0%,rgba(243,239,232,0.55)_20%,rgba(243,239,232,0.3)_30%,rgba(243,239,232,0.88)_44%,rgba(243,239,232,0.97)_100%)]" />
        <SmudgeWordmark
          hostRef={section}
          viewW={w}
          viewH={fs * 1.25 + 80}
          fontSize={fs}
          baseline={80 + fs * 0.75}
          tracking={-3}
          className="absolute left-0 top-0 w-full"
          style={{ height: fs * 1.25 + 80 }}
        />
        <div className="relative z-10 mx-auto flex w-full max-w-[720px] flex-1 flex-col justify-end px-[20px] pb-[28px] md:px-[40px] md:pb-[40px]" style={{ paddingTop: fs * 1.25 + 120 }}>
          <h1 className="text-[38px] font-semibold leading-[1.05] tracking-[-0.03em] md:text-[56px]">
            <span className="block">
              <Words text={HEADLINE_1} show={show} delay={200} />
            </span>
            <span className="block text-[#B5522E]">
              <Words text={HEADLINE_2} show={show} delay={400} />
            </span>
          </h1>
          <Fade show={show} delay={600}>
            <p className="mt-[14px] max-w-[480px] text-[16px] leading-[1.55] text-[#1D1B17]/75 md:text-[18px]">{INTRO}</p>
          </Fade>
          <Fade show={show} delay={750} className="mt-[22px] md:max-w-[560px]">
            <StudioCard mobile={w < 768} />
          </Fade>
          <div className="mt-[22px] border-t border-[#1D1B17]/10 pt-[12px]">
            <Facts items={t.hero.factsRight} show={show} delay={900} />
          </div>
        </div>
      </div>
      <div ref={veil} className="pointer-events-none absolute inset-0 bg-[#F3EEE9] opacity-0" />
    </section>
  )
}

export default function Hero() {
  const phase = useIntro()
  const show = phase !== 'loading'
  return (
    <Responsive
      desktop={
        <>
          <Loader phase={phase} />
          <DesktopNav show={show} />
          <HeroDesktop show={show} />
        </>
      }
      mobile={
        <>
          <Loader phase={phase} />
          <MobileNav show={show} />
          <HeroMobile show={show} />
        </>
      }
    />
  )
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

/**
 * Scroll-linked animation that runs on the browser's compositor (ScrollTimeline / ViewTimeline),
 * so it stays perfectly smooth while scrolling. Browsers without support simply skip the effect.
 */
function useViewAnim(
  target: React.RefObject<Element>,
  subject: React.RefObject<Element>,
  keyframes: Keyframe[],
  rangeStart: string,
  rangeEnd: string,
  deps: unknown[] = [],
) {
  useEffect(() => {
    const W = window as unknown as { ViewTimeline?: new (o: { subject: Element }) => AnimationTimeline }
    const el = target.current
    const sub = subject.current
    if (!el || !sub || !W.ViewTimeline || prefersReduced()) return
    const anim = el.animate(keyframes, {
      timeline: new W.ViewTimeline({ subject: sub }),
      rangeStart,
      rangeEnd,
      fill: 'both',
      easing: 'linear',
    } as KeyframeAnimationOptions)
    return () => anim.cancel()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

function Button({
  children,
  href = '#',
  variant = 'ink',
  className = '',
  onClick,
}: {
  children: ReactNode
  href?: string
  variant?: 'ink' | 'clay'
  className?: string
  onClick?: (e: React.MouseEvent) => void
}) {
  const base = variant === 'clay' ? 'bg-[#B5522E] text-[#F6F3EF]' : 'bg-[#1D1B17] text-[#F6F3EF]'
  const sweep = variant === 'clay' ? 'bg-[#1D1B17]' : 'bg-[#B5522E]'
  return (
    <a
      href={href}
      onClick={onClick}
      className={`group relative inline-flex items-center justify-center overflow-hidden rounded-full font-medium transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-[3px] hover:shadow-[0_14px_30px_-12px_rgba(29,26,23,0.5)] active:scale-[0.97] ${base} ${className}`}
    >
      <span className={`absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 ${sweep}`} />
      <span className="relative block h-[1.3em] overflow-hidden leading-[1.3em]">
        <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">{children}</span>
        <span className="absolute left-0 top-full block w-full text-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
          {children}
        </span>
      </span>
    </a>
  )
}

function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
