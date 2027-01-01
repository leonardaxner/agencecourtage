/* ==========================================================================
   About — Aurel (Courtage en crédit & financement)
   A statement that lights up word by word as you scroll, six studio
   promises, a tall studio photo and a note from the founders.
   100% self-contained.
   Needs: only React 18 + Tailwind CSS. Fonts load from Google Fonts (no npm package).
   ========================================================================== */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&display=swap'

const IMG = {
  studio: '/images/about.jpg',
}

const STATEMENT =
  'Chaque dossier commence par l’écoute de votre projet et de votre situation. Ensuite, nous comparons les offres des établissements agréés en Europe et négocions les conditions, avec la même exigence que si c’était notre propre capital.'

type IconName = 'sun' | 'leaf' | 'chair' | 'ruler' | 'tag' | 'calendar'
const PROMISES: { icon: IconName; text: string }[] = [
  { icon: 'sun', text: 'Une étude claire de votre capacité' },
  { icon: 'chair', text: 'Un interlocuteur unique du début à la fin' },
  { icon: 'leaf', text: 'Des partenaires agréés et vérifiés' },
  { icon: 'ruler', text: 'Un dossier monté et présenté avec rigueur' },
  { icon: 'tag', text: 'Des honoraires annoncés avant tout engagement' },
  { icon: 'calendar', text: 'Un suivi hebdomadaire jusqu’à la signature' },
]

const FRAME_H = 900

/* --------------------------------------------------------------------------
   Pieces
   -------------------------------------------------------------------------- */
function Icon({ name }: { name: IconName }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox="0 0 24 24" className="h-[20px] w-[20px] shrink-0 text-[#B5522E]" aria-hidden>
      {name === 'sun' && (
        <>
          <circle cx="12" cy="12" r="4" {...p} />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" {...p} />
        </>
      )}
      {name === 'leaf' && <path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14Zm0 0 8-8" {...p} />}
      {name === 'chair' && <path d="M7 3h10v8H7zM5 11h14v4H5zM7 15v6M17 15v6" {...p} />}
      {name === 'ruler' && <path d="M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2" {...p} />}
      {name === 'tag' && (
        <>
          <path d="M3 12V3h9l9 9-9 9z" {...p} />
          <circle cx="7.5" cy="7.5" r="1.3" {...p} />
        </>
      )}
      {name === 'calendar' && <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" {...p} />}
    </svg>
  )
}

/** Words light up one after another as the paragraph travels through the viewport */
function ScrollLitText({ text, className = '', style }: { text: string; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const words = text.split(' ')
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>('[data-w]'))
    if (prefersReduced()) {
      spans.forEach((s) => (s.style.opacity = '1'))
      return
    }
    let raf = 0
    const run = () => {
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = Math.min(1, Math.max(0, (vh * 0.82 - r.top) / (r.height + vh * 0.3)))
      const lit = p * spans.length * 1.08
      spans.forEach((s, i) => {
        const o = Math.min(1, Math.max(0, lit - i))
        s.style.opacity = String(0.18 + o * 0.82)
      })
    }
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(run)
    }
    run()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [text])
  return (
    <p ref={ref} className={className} style={style}>
      {words.map((w, i) => (
        <span key={i} data-w className="transition-opacity duration-300" style={{ opacity: 0.18 }}>
          {w}{' '}
        </span>
      ))}
    </p>
  )
}

function StudioPhoto({ className = '' }: { className?: string }) {
  return (
    <div className={`group rounded-[22px] bg-[#E7E0D5] p-[10px] ${className}`}>
      <div className="relative h-full overflow-hidden rounded-[14px]">
        <img
          src={IMG.studio}
          alt="Main étalant des documents financiers et des plans sur un bureau en chêne"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-[50%_60%] transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
        />
        <span className="absolute bottom-[12px] left-[12px] rounded-full bg-[#F7F3EF]/90 px-[12px] py-[5px] text-[12px] font-medium">
          Nos bureaux à Vaduz, Liechtenstein
        </span>
      </div>
    </div>
  )
}

function StudioButton() {
  return (
    <a href="#projects" className="group inline-flex items-center gap-[6px]">
      <span className="relative inline-flex h-[54px] items-center overflow-hidden rounded-full bg-[#1C1A16] px-[26px] text-[16px] font-medium text-[#F7F3EF] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[3px] group-active:scale-[0.97]">
        <span className="absolute inset-0 origin-left scale-x-0 bg-[#B5522E] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
        <span className="relative block h-[1.3em] overflow-hidden leading-[1.3em]">
          <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">Découvrir le cabinet</span>
          <span className="absolute left-0 top-full block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">Découvrir le cabinet</span>
        </span>
      </span>
      <span className="flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#B5522E] text-[#F7F3EF] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[3px] group-hover:rotate-[-45deg]">
        <svg viewBox="0 0 16 16" className="h-[16px] w-[16px]" fill="none" aria-hidden>
          <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </a>
  )
}

/* --------------------------------------------------------------------------
   Desktop artboard (1600 × 900)
   -------------------------------------------------------------------------- */
function AboutDesktop() {
  return (
    <Artboard id="studio" height={FRAME_H} className="bg-[#F2EFE9]">
      <Reveal style={at(80, 110)}>
        <Label>À propos du cabinet</Label>
      </Reveal>
      <ScrollLitText text={STATEMENT} className="absolute text-[46px] font-medium leading-[1.2] tracking-[-0.03em] text-[#1C1A16]" style={at(80, 158, 920)} />

      <div className="absolute grid grid-cols-3 gap-x-[36px] gap-y-[22px]" style={at(80, 560, 920)}>
        {PROMISES.map((pr, i) => (
          <Reveal key={pr.text} delay={i * 70}>
            <div className="flex items-start gap-[12px] border-t border-[#1C1A16]/10 pt-[16px] text-[17px] leading-[1.35] text-[#1C1A16]/85">
              <Icon name={pr.icon} />
              {pr.text}
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal delay={200} style={at(80, 750)}>
        <StudioButton />
      </Reveal>

      <Reveal delay={150} style={at(1120, 110, 400, 520)}>
        <StudioPhoto className="h-[520px]" />
      </Reveal>
      <Reveal delay={260} style={at(1120, 660, 400)}>
        <p className="text-[20px] font-semibold tracking-[-0.02em] text-[#1C1A16]">Claire von Rohr & Marc Delacroix</p>
        <p className="mt-[6px] text-[15px] leading-[1.5] text-[#1C1A16]/60">
          Fondateurs. Une ancienne analyste de crédit et un conseiller en financement qui relisent encore chaque dossier avant de le soumettre aux établissements.
        </p>
      </Reveal>
    </Artboard>
  )
}

/* --------------------------------------------------------------------------
   Mobile & tablet
   -------------------------------------------------------------------------- */
function AboutMobile() {
  return (
    <section id="studio" className="bg-[#F2EFE9]">
      <div className="mx-auto max-w-[760px] px-[20px] pb-[72px] pt-[72px] md:px-[40px] md:pb-[96px] md:pt-[96px]">
        <Reveal>
          <Label>À propos du cabinet</Label>
        </Reveal>
        <ScrollLitText text={STATEMENT} className="mt-[22px] text-[27px] font-medium leading-[1.22] tracking-[-0.025em] md:text-[38px]" />
        <Reveal className="mt-[32px]">
          <StudioPhoto className="h-[320px] md:h-[440px]" />
        </Reveal>
        <div className="mt-[30px] grid gap-[14px] md:grid-cols-2 md:gap-x-[28px]">
          {PROMISES.map((pr, i) => (
            <Reveal key={pr.text} delay={i * 60}>
              <div className="flex items-start gap-[12px] border-t border-[#1C1A16]/10 pt-[14px] text-[16px] text-[#1C1A16]/85">
                <Icon name={pr.icon} />
                {pr.text}
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-[32px]">
          <StudioButton />
        </Reveal>
        <Reveal className="mt-[36px]">
          <p className="text-[19px] font-semibold tracking-[-0.02em]">Claire von Rohr & Marc Delacroix</p>
          <p className="mt-[6px] text-[15px] leading-[1.5] text-[#1C1A16]/60">
            Fondateurs. Une ancienne analyste de crédit et un conseiller en financement qui relisent encore chaque dossier avant de le soumettre aux établissements.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

export default function About() {
  return <Responsive desktop={<AboutDesktop />} mobile={<AboutMobile />} />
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
    <p className={`flex items-center gap-[10px] text-[15px] font-medium ${tone === 'light' ? 'text-[#EFE9E0]/70' : 'text-[#1C1A16]/70'} ${className}`}>
      <span className="h-[7px] w-[7px] rounded-full bg-[#B5522E]" />
      {children}
    </p>
  )
}
