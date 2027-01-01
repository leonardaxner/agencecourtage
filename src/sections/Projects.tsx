/* ==========================================================================
   Projects — Aurel (Courtage en crédit & financement)
   Dark showcase: large project photos scroll on the left while a panel on the
   right (title, note and an index of projects with a sliding clay marker)
   stays in place with CSS sticky.
   100% self-contained.
   Needs: only React 18 + Tailwind CSS. Fonts load from Google Fonts (no npm package).
   ========================================================================== */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

const FONT_URL = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&display=swap'

const PROJECTS = [
  {
    name: 'Résidence am Stamm',
    place: 'Vaduz',
    meta: 'Crédit immobilier · 1,8 M CHF',
    year: '2025',
    img: '/images/project-1.jpg',
    alt: 'Résidence contemporaine en pierre et bois dans la vallée du Rhin',
    pos: '50% 60%',
  },
  {
    name: 'Atelier Rheinpark',
    place: 'Schaan',
    meta: 'Crédit d’investissement · 620 k CHF',
    year: '2024',
    img: '/images/project-2.jpg',
    alt: 'Atelier et bureaux modernes en verre et chêne clair',
    pos: '50% 50%',
  },
  {
    name: 'Villa am Berg',
    place: 'Zug',
    meta: 'Refinancement · 2,4 M CHF',
    year: '2025',
    img: '/images/hero.jpg',
    alt: 'Intérieur lumineux avec table en chêne et vue sur les Alpes',
    pos: '50% 55%',
  },
  {
    name: 'Groupe Alpenrost',
    place: 'St. Gallen',
    meta: 'Financement PME · 1,1 M EUR',
    year: '2024',
    img: '/images/service-2.jpg',
    alt: 'Espace de travail contemporain cloisonné en chêne',
    pos: '50% 50%',
  },
  {
    name: 'Portefeuille Helvetia',
    place: 'Zurich',
    meta: 'Structuration patrimoniale · 3,2 M CHF',
    year: '2026',
    img: '/images/about.jpg',
    alt: 'Documents financiers et plans étalés sur un bureau en chêne',
    pos: '50% 60%',
  },
]

const TOP = 120
const IMG_H = 680
const GAP = 12
const BOTTOM = 120
const LIST_Y = 380
const ROW = 64
const PANEL_X = 1130
const FRAME_H = TOP + PROJECTS.length * (IMG_H + GAP) - GAP + BOTTOM

/* --------------------------------------------------------------------------
   One photo with a gentle compositor-driven parallax
   -------------------------------------------------------------------------- */
function Photo({ p, i, onActive }: { p: (typeof PROJECTS)[number]; i: number; onActive: (i: number) => void }) {
  const fig = useRef<HTMLElement>(null)
  const img = useRef<HTMLImageElement>(null)
  useViewAnim(img, fig, [{ transform: 'translate3d(0,-5%,0) scale(1.12)' }, { transform: 'translate3d(0,5%,0) scale(1.12)' }], 'cover 0%', 'cover 100%')
  // the photo crossing the middle of the screen becomes the active one
  useEffect(() => {
    const el = fig.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && onActive(i), { rootMargin: '-50% 0px -50% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [i, onActive])
  return (
    <figure ref={fig} data-project={i} className="group absolute m-0 overflow-hidden bg-[#1F1A18]" style={at(80, TOP + i * (IMG_H + GAP), 1000, IMG_H)}>
      <img ref={img} src={p.img} alt={p.alt} loading="lazy" decoding="async" className="h-full w-full scale-[1.12] object-cover will-change-transform" style={{ objectPosition: p.pos }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[180px] bg-[linear-gradient(0deg,rgba(20,18,16,0.6),rgba(20,18,16,0))]" />
      <figcaption className="absolute bottom-[24px] left-[26px] right-[26px] flex items-end justify-between">
        <span>
          <span className="block text-[15px] text-[#EFE8E1]/75">
            {p.place}, {p.year} · {p.meta}
          </span>
          <span className="mt-[4px] block text-[32px] font-medium tracking-[-0.03em]">{p.name}</span>
        </span>
        <span className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-[#F3EFE9] text-[#1C1A16] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-45 group-hover:scale-110">
          <ArrowIcon className="h-[15px] w-[15px]" />
        </span>
      </figcaption>
    </figure>
  )
}

/* --------------------------------------------------------------------------
   Desktop
   -------------------------------------------------------------------------- */
function ProjectsDesktop() {
  const { w, h } = useViewport()
  const s = w / 1600
  const stageH = h / s
  const sec = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  const jump = (i: number) => {
    const el = sec.current?.querySelector(`[data-project="${i}"]`)
    if (!el) return
    const r = el.getBoundingClientRect()
    window.scrollTo({ top: window.scrollY + r.top - (h - r.height) / 2, behavior: 'smooth' })
  }
  return (
    <section id="projects" ref={sec} className="relative w-full bg-[#141311] text-[#EFE8E1]" style={{ height: FRAME_H * s }}>
      {/* photos scroll natively */}
      <div className="absolute left-0 top-0" style={{ width: 1600, height: FRAME_H, transform: `scale(${s})`, transformOrigin: 'top left' }}>
        {PROJECTS.map((p, i) => (
          <Photo key={p.name} p={p} i={i} onActive={setActive} />
        ))}
      </div>

      {/* right panel: CSS sticky, so it stays perfectly still */}
      <div className="pointer-events-none absolute inset-y-0 right-0" style={{ width: (1600 - PANEL_X) * s }}>
        <div className="pointer-events-auto sticky top-0 overflow-hidden" style={{ height: h }}>
          <div className="absolute left-0 top-0" style={{ width: 1600 - PANEL_X, height: stageH, transform: `scale(${s})`, transformOrigin: 'top left' }}>
            <Reveal style={at(0, 120)}>
              <Label tone="light">Dossiers sélectionnés</Label>
            </Reveal>
            <Reveal delay={120} style={at(0, 160, 400)}>
              <h2 className="text-[50px] font-medium leading-[1.04] tracking-[-0.035em]">Dossiers menés à bien</h2>
            </Reveal>
            <Reveal delay={200} style={at(0, 290, 380)}>
              <p className="text-[16px] leading-[1.5] text-[#EFE8E1]/60">Financements immobiliers, entrepreneuriaux et patrimoniaux de ces trois dernières années.</p>
            </Reveal>

            <div className="absolute" style={at(0, LIST_Y, 390, ROW * PROJECTS.length)}>
              <span className="absolute left-0 top-0 h-full w-px bg-[#EFE8E1]/15" />
              <span
                className="absolute left-0 top-0 w-[3px] bg-[#B5532E]"
                style={{ height: ROW, transform: `translateY(${active * ROW}px)`, transition: 'transform 700ms cubic-bezier(0.16,1,0.3,1)' }}
              />
              {PROJECTS.map((p, i) => (
                <button
                  key={p.name}
                  onClick={() => jump(i)}
                  className="group absolute left-0 flex w-full items-center justify-between pl-[24px] text-left"
                  style={{ top: i * ROW, height: ROW }}
                >
                  <span
                    className="text-[22px] font-medium tracking-[-0.02em] transition-all duration-500"
                    style={{ color: active === i ? '#EFE8E1' : 'rgba(239,233,225,0.4)', transform: active === i ? 'translateX(8px)' : 'none' }}
                  >
                    {p.name}
                  </span>
                  <span className="text-[14px] tabular-nums transition-colors duration-500" style={{ color: active === i ? '#E07B52' : 'rgba(239,233,225,0.35)' }}>
                    {p.year}
                  </span>
                </button>
              ))}
            </div>
            <p className="absolute text-[15px] text-[#EFE8E1]/50" style={at(0, LIST_Y + ROW * PROJECTS.length + 30, 390)}>
              {PROJECTS[active].place} · {PROJECTS[active].meta}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------------------
   Mobile & tablet
   -------------------------------------------------------------------------- */
function ProjectsMobile() {
  return (
    <section id="projects" className="bg-[#141311] px-[20px] pb-[64px] pt-[64px] text-[#EFE8E1] md:px-[40px] md:pb-[88px] md:pt-[88px]">
      <Reveal>
        <Label tone="light">Dossiers sélectionnés</Label>
        <h2 className="mt-[14px] text-[40px] font-medium leading-[1.04] tracking-[-0.04em]">Dossiers menés à bien</h2>
        <p className="mt-[12px] text-[16px] leading-[1.5] text-[#EFE8E1]/65">Financements immobiliers, entrepreneuriaux et patrimoniaux de ces trois dernières années.</p>
      </Reveal>
      <div className="mt-[32px] grid gap-[14px] md:grid-cols-2 md:gap-[18px]">
        {PROJECTS.map((p) => (
          <Reveal key={p.name}>
            <figure className="relative m-0 overflow-hidden">
              <img src={p.img} alt={p.alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" style={{ objectPosition: p.pos }} />
              <div className="absolute inset-x-0 bottom-0 h-[110px] bg-[linear-gradient(0deg,rgba(20,18,16,0.6),rgba(20,18,16,0))]" />
              <figcaption className="absolute bottom-[14px] left-[14px] right-[14px]">
                <span className="block text-[13px] text-[#EFE8E1]/75">
                  {p.place}, {p.year}
                </span>
                <span className="mt-[2px] block text-[22px] font-medium tracking-[-0.03em]">{p.name}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export default function Projects() {
  return <Responsive desktop={<ProjectsDesktop />} mobile={<ProjectsMobile />} />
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
  return <div className="font-['Inter_Tight',sans-serif] text-[#1C1A16] antialiased">{isDesktop ? desktop : mobile}</div>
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

function Label({ children, tone = 'ink', className = '' }: { children: ReactNode; tone?: 'ink' | 'light'; className?: string }) {
  return (
    <p className={`flex items-center gap-[10px] text-[15px] font-medium ${tone === 'light' ? 'text-[#EFE8E1]/70' : 'text-[#1C1A16]/70'} ${className}`}>
      <span className="h-[7px] w-[7px] rounded-full bg-[#B5532E]" />
      {children}
    </p>
  )
}

function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
