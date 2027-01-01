/* ==========================================================================
   Testimonials — Aurel (Courtage en crédit & financement)
   A large heading stays put on the left (CSS sticky) while client cards
   scroll up in two staggered columns on the right, each at its own pace.
   100% self-contained.
   Needs: only React 18 + Tailwind CSS. Fonts load from Google Fonts (no npm package).
   ========================================================================== */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

const FONT_URL = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap'

const REVIEWS = [
  {
    name: 'Elena Brunner',
    role: 'Propriétaire, Vaduz',
    quote: 'Aurel a comparé cinq établissements en deux semaines et obtenu un taux nettement meilleur que celui de notre banque historique.',
    img: '/images/client-1.jpg',
    pos: '50% 25%',
  },
  {
    name: 'Thomas Meier',
    role: 'Dirigeant d’une PME, Schaan',
    quote: 'Le dossier de notre entreprise a été présenté avec une précision remarquable. Le financement a été signé avant la fin du trimestre.',
    img: '/images/client-2.jpg',
    pos: '50% 20%',
  },
  {
    name: 'Sophie Laurent',
    role: 'Investisseuse, Genève',
    quote: 'Une approche calme et transparente : chaque hypothèse était chiffrée, aucun frais caché, un vrai suivi jusqu’à la signature.',
    img: '/images/client-3.jpg',
    pos: '50% 20%',
  },
  {
    name: 'Andreas Keller',
    role: 'Architecte, Zurich',
    quote: 'Pour mon projet de construction, ils ont trouvé un montage que trois banques avaient écarté sans même l’étudier.',
    img: '/images/client-4.jpg',
    pos: '55% 25%',
  },
  {
    name: 'Nadia Rossi',
    role: 'Directrice financière, Milan',
    quote: 'Nous cherchions un partenaire fiable pour un financement transfrontalier. La coordination entre les établissements a été irréprochable.',
    img: '/images/client-5.jpg',
    pos: '50% 30%',
  },
]

const CARD_W = 300
const CARD_X = [860, 1220, 860, 1220, 860]
const CARD_TOP = [260, 600, 960, 1300, 1660]
const DRIFT = [0, 90, -40, 80, -30] // extra px of movement, gives each card its own pace
const TILT = [-2, 2, -1.5, 2.5, -2]
const FRAME_H = 2460

/* --------------------------------------------------------------------------
   Pieces
   -------------------------------------------------------------------------- */
function Stars({ className = '' }: { className?: string }) {
  return (
    <span className={`flex gap-[3px] text-[#B5522E] ${className}`} aria-label="5 out of 5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-[14px] w-[14px]" fill="currentColor" aria-hidden>
          <path d="m10 1.5 2.6 5.5 6 .7-4.4 4.1 1.1 6-5.3-3-5.3 3 1.1-6L1.4 7.7l6-.7z" />
        </svg>
      ))}
    </span>
  )
}

function Card({ r, mobile }: { r: (typeof REVIEWS)[number]; mobile?: boolean }) {
  return (
    <article className="group rounded-[22px] bg-[#FBF8F5] p-[10px] shadow-[0_30px_60px_-30px_rgba(29,26,23,0.45)]">
      <div className={`overflow-hidden rounded-[16px] ${mobile ? 'h-[260px]' : 'h-[300px]'}`}>
        <img
          src={r.img}
          alt={`Portrait de ${r.name}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
          style={{ objectPosition: r.pos }}
        />
      </div>
      <div className="px-[8px] pb-[10px] pt-[14px]">
        <p className="text-[20px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#1D1B17]">{r.name}</p>
        <p className="mt-[3px] text-[14px] font-medium text-[#B5522E]">{r.role}</p>
        <p className="mt-[10px] text-[15px] leading-[1.5] text-[#1D1B17]/70">“{r.quote}”</p>
        <Stars className="mt-[12px]" />
      </div>
    </article>
  )
}

/** Card scrolls natively with the page; a small compositor-driven drift varies its pace */
function FloatingCard({ i, section }: { i: number; section: React.RefObject<HTMLElement> }) {
  const ref = useRef<HTMLDivElement>(null)
  const d = DRIFT[i]
  useViewAnim(
    ref,
    section,
    [{ transform: `translate3d(0,${d}px,0) rotate(${TILT[i]}deg)` }, { transform: `translate3d(0,${-d}px,0) rotate(${-TILT[i] / 2}deg)` }],
    'contain 0%',
    'contain 100%',
  )
  return (
    <div ref={ref} className="pointer-events-auto absolute will-change-transform" style={{ ...at(CARD_X[i], CARD_TOP[i], CARD_W), transform: `rotate(${TILT[i]}deg)` }}>
      <Card r={REVIEWS[i]} />
    </div>
  )
}

/* --------------------------------------------------------------------------
   Desktop
   -------------------------------------------------------------------------- */
function TestimonialsDesktop() {
  const { w, h } = useViewport()
  const s = w / 1600
  const sec = useRef<HTMLElement>(null)
  return (
    <section ref={sec} className="relative w-full bg-[#F2EEE8]" style={{ height: FRAME_H * s }}>
      {/* sticky heading on the left */}
      <div className="absolute inset-y-0 left-0" style={{ width: 780 * s }}>
        <div className="sticky top-0 flex items-center" style={{ height: h }}>
          <div style={{ width: 780, transform: `scale(${s})`, transformOrigin: 'left center', paddingLeft: 80 }}>
            <Reveal>
              <Label>Paroles de clients</Label>
            </Reveal>
            <Reveal delay={120}>
              <h2 className="mt-[22px] text-[84px] font-medium leading-[1] tracking-[-0.045em] text-[#1D1B17]">
                La parole à ceux dont nous finançons les projets.
              </h2>
            </Reveal>
            <Reveal delay={220}>
              <p className="mt-[26px] max-w-[440px] text-[18px] leading-[1.55] text-[#1D1B17]/60">
                Particuliers, dirigeants et investisseurs, quelques mois après la signature de leur financement.
              </p>
            </Reveal>
          </div>
        </div>
      </div>
      {/* cards scroll past on the right */}
      <div className="pointer-events-none absolute left-0 top-0" style={{ width: 1600, height: FRAME_H, transform: `scale(${s})`, transformOrigin: 'top left' }}>
        {REVIEWS.map((r, i) => (
          <FloatingCard key={r.name} i={i} section={sec} />
        ))}
      </div>
    </section>
  )
}

/* --------------------------------------------------------------------------
   Mobile & tablet
   -------------------------------------------------------------------------- */
function TestimonialsMobile() {
  return (
    <section className="bg-[#F2EEE8]">
      <div className="mx-auto max-w-[760px] px-[20px] pb-[64px] pt-[64px] md:px-[40px] md:pb-[88px] md:pt-[88px]">
        <Reveal>
          <Label>Paroles de clients</Label>
          <h2 className="mt-[16px] text-[38px] font-medium leading-[1.04] tracking-[-0.04em] md:text-[54px]">La parole à ceux dont nous finançons les projets.</h2>
        </Reveal>
        <div className="mt-[30px] grid gap-[22px] md:grid-cols-2 md:gap-[24px]">
          {REVIEWS.map((r, i) => (
            <Reveal key={r.name} className={i % 2 ? 'md:mt-[60px]' : ''}>
              <Card r={r} mobile />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Testimonials() {
  return <Responsive desktop={<TestimonialsDesktop />} mobile={<TestimonialsMobile />} />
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
    <p className={`flex items-center gap-[10px] text-[15px] font-medium ${tone === 'light' ? 'text-[#EEE9E1]/70' : 'text-[#1D1B17]/70'} ${className}`}>
      <span className="h-[7px] w-[7px] rounded-full bg-[#B5522E]" />
      {children}
    </p>
  )
}
