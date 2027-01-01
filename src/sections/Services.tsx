/* ==========================================================================
   Services — Aurel (Courtage en crédit & financement)
   Split layout: a framed photo on the left that changes with the service you
   hover, and five service rows on the right with a plate that glides to the
   active row while its title shifts through a soft light gradient.
   100% self-contained.
   Needs: only React 18 + Tailwind CSS. Fonts load from Google Fonts (no npm package).
   ========================================================================== */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

const FONT_URL = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap'

const SERVICES = [
  {
    title: 'Crédit immobilier',
    text: 'Achat, construction ou refinancement en Suisse, au Liechtenstein et en Europe : nous comparons les taux, les amortissements et les conditions de chaque établissement.',
    tags: ['Taux fixes & variables', 'Refinancement', 'Propriétaires'],
    img: '/images/service-1.jpg',
    alt: 'Mur de plâtre ensoleillé avec un dessin encadré et un lampadaire en lin',
  },
  {
    title: 'Financement d’entreprise',
    text: 'Crédits d’exploitation, investissements et lignes de trésorerie pour les PME et les indépendants, présentés avec un dossier structuré et défendable.',
    tags: ['PME', 'Trésorerie', 'Crédit d’investissement'],
    img: '/images/service-2.jpg',
    alt: 'Bureau contemporain avec cloisonnage en chêne et table de réunion',
  },
  {
    title: 'Investissement',
    text: 'Structuration de portefeuilles et accès à des véhicules régulés, choisis selon votre horizon, votre fiscalité et votre profil de risque.',
    tags: ['Allocation', 'Véhicules régulés', 'Long terme'],
    img: '/images/service-3.jpg',
    alt: 'Fauteuil en cuir argile auprès d’un lampadaire en laiton dans un bureau calme',
  },
  {
    title: 'Courtage bancaire',
    text: 'Nous identifions les banques, caisses et fonds agréés les plus adaptés à votre profil et orchestrons les échanges et la négociation en votre nom.',
    tags: ['Réseau vérifié', 'Comparatif', 'Négociation'],
    img: '/images/service-4.jpg',
    alt: 'Table de réunion ensoleillée avec des dossiers et deux chaises en lin',
  },
  {
    title: 'Suivi & conformité',
    text: 'Vérification des documents, coordination des délais et accompagnement jusqu’au décaissement, dans le respect des règles applicables à chaque pays.',
    tags: ['KYC & conformité', 'Suivi de dossier', 'Signature'],
    img: '/images/service-5.jpg',
    alt: 'Espace d’accueil lumineux avec canapé ivoire et bureau de consultation',
  },
]

const FRAME_H = 940
const ROW_H = 100

/* --------------------------------------------------------------------------
   Pieces
   -------------------------------------------------------------------------- */
function PhotoStack({ active, className = '' }: { active: number; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[24px] bg-[#E3D8CC] ${className}`}>
      {SERVICES.map((s, i) => (
        <img
          key={s.title}
          src={s.img}
          alt={s.alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            opacity: i === active ? 1 : 0,
            transform: i === active ? 'scale(1)' : 'scale(1.08)',
            transition: 'opacity 900ms cubic-bezier(0.16,1,0.3,1), transform 1400ms cubic-bezier(0.16,1,0.3,1)',
          }}
        />
      ))}
      <div className="absolute inset-x-[14px] bottom-[14px] rounded-[18px] bg-[#F7F2EF]/85 p-[18px] backdrop-blur-md">
        <div className="relative">
          {SERVICES.map((s, i) => (
            <div
              key={s.title}
              className={i === active ? 'relative' : 'absolute inset-x-0 top-0'}
              style={{ opacity: i === active ? 1 : 0, transform: i === active ? 'none' : 'translateY(10px)', transition: 'all 600ms cubic-bezier(0.16,1,0.3,1)' }}
            >
              <p className="text-[16px] leading-[1.5] text-[#1D1B17]/80">{s.text}</p>
              <div className="mt-[12px] flex flex-wrap gap-[8px]">
                {s.tags.map((t) => (
                  <span key={t} className="rounded-full border border-[#1D1B17]/15 px-[12px] py-[5px] text-[13px] text-[#1D1B17]/75">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ServiceRows({ active, setActive, size }: { active: number; setActive: (i: number) => void; size: 'lg' | 'sm' }) {
  const rowH = size === 'lg' ? ROW_H : 68
  return (
    <div className="relative">
      <span
        className="absolute inset-x-0 top-0 rounded-[16px] bg-[#FAF8F4] shadow-[0_18px_40px_-26px_rgba(29,26,23,0.45)]"
        style={{ height: rowH, transform: `translateY(${active * rowH}px)`, transition: 'transform 650ms cubic-bezier(0.16,1,0.3,1)' }}
      />
      {SERVICES.map((s, i) => {
        const on = i === active
        return (
          <button
            key={s.title}
            onMouseEnter={() => size === 'lg' && setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            className={`relative flex w-full items-center border-b border-[#1D1B17]/10 text-left ${size === 'lg' ? 'gap-[28px] px-[24px]' : 'gap-[14px] px-[14px]'}`}
            style={{ height: rowH }}
          >
            <span className={`w-[28px] font-medium tabular-nums ${size === 'lg' ? 'text-[15px]' : 'text-[13px]'} ${on ? 'text-[#B4532F]' : 'text-[#1D1B17]/40'}`}>0{i + 1}</span>
            <span
              className={`flex-1 bg-clip-text font-semibold text-transparent transition-[background-position] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                size === 'lg' ? 'text-[44px] tracking-[-0.035em]' : 'text-[24px] tracking-[-0.03em]'
              }`}
              style={{
                backgroundImage: 'linear-gradient(100deg,#1D1B17 0%,#1D1B17 45%,#B4532F 62%,#D9A584 78%,#9C8B7C 100%)',
                backgroundSize: '220% 100%',
                backgroundPosition: on ? '100% 0' : '0% 0',
              }}
            >
              {s.title}
            </span>
            <span
              className={`flex items-center justify-center rounded-full transition-all duration-500 ${size === 'lg' ? 'h-[44px] w-[44px]' : 'h-[34px] w-[34px]'} ${
                on ? '-rotate-45 bg-[#B4532F] text-[#F7F2EF]' : 'bg-transparent text-[#1D1B17]/40'
              }`}
            >
              <ArrowIcon className="h-[15px] w-[15px]" />
            </span>
          </button>
        )
      })}
    </div>
  )
}

/* --------------------------------------------------------------------------
   Desktop artboard (1600 × 940)
   -------------------------------------------------------------------------- */
function ServicesDesktop() {
  const [active, setActive] = useState(0)
  return (
    <Artboard id="services" height={FRAME_H} className="bg-[#EDE7DD]">
      <Reveal delay={100} style={at(80, 120, 640, 700)}>
        <PhotoStack active={active} className="h-[700px]" />
      </Reveal>
      <Reveal style={at(820, 120)}>
        <Label>Nos solutions</Label>
      </Reveal>
      <Reveal delay={120} style={at(820, 162, 700)}>
        <h2 className="text-[46px] font-medium leading-[1.1] tracking-[-0.035em]">Un cabinet, de la première étude au décaissement.</h2>
      </Reveal>
      <Reveal delay={220} style={at(820, 318, 700)}>
        <ServiceRows active={active} setActive={setActive} size="lg" />
      </Reveal>
    </Artboard>
  )
}

/* --------------------------------------------------------------------------
   Mobile & tablet
   -------------------------------------------------------------------------- */
function ServicesMobile() {
  const [active, setActive] = useState(0)
  return (
    <section id="services" className="bg-[#EDE7DD]">
      <div className="mx-auto max-w-[760px] px-[20px] pb-[64px] pt-[64px] md:px-[40px] md:pb-[88px] md:pt-[88px]">
        <Reveal>
          <Label>Nos solutions</Label>
          <h2 className="mt-[14px] text-[32px] font-medium leading-[1.12] tracking-[-0.03em] md:text-[42px]">Un cabinet, de la première étude au décaissement.</h2>
        </Reveal>
        <Reveal delay={120} className="mt-[26px]">
          <PhotoStack active={active} className="h-[440px] md:h-[560px]" />
        </Reveal>
        <Reveal delay={200} className="mt-[18px]">
          <ServiceRows active={active} setActive={setActive} size="sm" />
        </Reveal>
      </div>
    </section>
  )
}

export default function Services() {
  return <Responsive desktop={<ServicesDesktop />} mobile={<ServicesMobile />} />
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
    <p className={`flex items-center gap-[10px] text-[15px] font-medium ${tone === 'light' ? 'text-[#EFE8E0]/70' : 'text-[#1D1B17]/70'} ${className}`}>
      <span className="h-[7px] w-[7px] rounded-full bg-[#B4532F]" />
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
