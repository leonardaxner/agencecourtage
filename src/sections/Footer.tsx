/* ==========================================================================
   Footer — Aurel (Courtage en crédit & financement)
   Newsletter, link columns, a giant wordmark whose letters lift and turn
   clay on hover, and the legal bar.
   100% self-contained.
   Needs: only React 18 + Tailwind CSS. Fonts load from Google Fonts (no npm package).
   ========================================================================== */
import { useRef, useState, useEffect, type CSSProperties, type FormEvent, type ReactNode } from 'react'

const FONT_URL = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap'

const COLUMNS = [
  { title: 'Cabinet', links: [['Le cabinet', '#studio'], ['Dossiers', '#projects'], ['Notre approche', '#top'], ['Contact', '#contact']] },
  { title: 'Solutions', links: [['Crédit immobilier', '#services'], ['Financement d’entreprise', '#services'], ['Investissement', '#services'], ['Courtage bancaire', '#services']] },
  { title: 'Suivre', links: [['LinkedIn', '#top'], ['Instagram', '#top'], ['X', '#top']] },
]
const WORD = 'AUREL'
const FRAME_H = 680

/* --------------------------------------------------------------------------
   Pieces
   -------------------------------------------------------------------------- */
function LinkA({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        const el = href.startsWith('#') ? document.querySelector(href) : null
        if (el) {
          e.preventDefault()
          el.scrollIntoView({ behavior: 'smooth' })
        }
      }}
      className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-[2px] transition-[background-size,color] duration-500 hover:bg-[length:100%_1px] hover:text-[#B5522E]"
    >
      {children}
    </a>
  )
}

function Newsletter() {
  const [done, setDone] = useState(false)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setDone(true)
  }
  return (
    <div>
      <p className="text-[28px] font-medium leading-[1.1] tracking-[-0.035em]">Lettre du cabinet</p>
      <p className="mt-[8px] text-[15px] text-[#1D1A17]/60">Une lettre par saison avec l’actualité des taux, les évolutions réglementaires et nos retours de terrain.</p>
      <form onSubmit={submit} className="mt-[18px] flex h-[54px] items-center rounded-full border border-[#1D1A17]/15 bg-[#FBF9F5] pl-[20px] pr-[6px]">
        <input
          required
          type="email"
          placeholder={done ? 'Merci, vous êtes inscrit' : 'Votre email'}
          disabled={done}
          className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#1D1A17]/40"
        />
        <button
          type="submit"
          className="group relative h-[42px] overflow-hidden rounded-full bg-[#B5522E] px-[18px] text-[14px] font-medium text-[#F6F2EE] transition-transform duration-500 hover:-translate-y-[2px] active:scale-[0.97]"
        >
          <span className="absolute inset-0 origin-left scale-x-0 bg-[#1D1A17] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
          <span className="relative">{done ? 'Inscrit' : 'S’inscrire'}</span>
        </button>
      </form>
    </div>
  )
}

function GiantWord({ size }: { size: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref)
  const on = seen || prefersReduced()
  return (
    <div ref={ref} className="flex justify-center overflow-hidden" aria-label="Aurel">
      {WORD.split('').map((c, i) => (
        <span key={i} className="inline-block" style={{ clipPath: 'inset(-30% -30% 0 -30%)' }}>
          <span
            className="inline-block cursor-default font-bold leading-[0.82] tracking-[-0.06em] text-[#DCD5C9] transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:!-translate-y-[4%] hover:text-[#B5522E]"
            style={{
              fontSize: size,
              transform: on ? 'none' : 'translateY(100%)',
              transition: `transform 1200ms cubic-bezier(0.16,1,0.3,1) ${i * 80}ms, color 500ms ease`,
            }}
          >
            {c}
          </span>
        </span>
      ))}
    </div>
  )
}

function toTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function openConsent() {
  window.dispatchEvent(new Event('aurel:open-consent'))
}

/* --------------------------------------------------------------------------
   Desktop artboard (1600 × 680)
   -------------------------------------------------------------------------- */
function FooterDesktop() {
  return (
    <Artboard as="footer" height={FRAME_H} className="bg-[#F3EFE8]">
      <div className="absolute h-px bg-[#1D1A17]/10" style={at(80, 0, 1440)} />
      <Reveal style={at(80, 80, 520)}>
        <Newsletter />
      </Reveal>
      {COLUMNS.map((col, i) => (
        <Reveal key={col.title} delay={100 + i * 90} style={at(900 + i * 220, 84, 200)}>
          <p className="text-[14px] font-medium text-[#1D1A17]/50">{col.title}</p>
          <ul className="mt-[16px] grid gap-[10px] text-[16px]">
            {col.links.map(([l, h]) => (
              <li key={l}>
                <LinkA href={h}>{l}</LinkA>
              </li>
            ))}
          </ul>
        </Reveal>
      ))}

      <div className="absolute" style={at(0, 290, 1600)}>
        <GiantWord size={330} />
      </div>

      <div className="absolute flex items-center justify-between border-t border-[#1D1A17]/10 pt-[18px] text-[14px] text-[#1D1A17]/55" style={at(80, 610, 1440)}>
        <span>© 2026 Aurel Finance AG. Tous droits réservés.</span>
        <span className="flex gap-[28px]">
          <LinkA href="#top">Confidentialité</LinkA>
          <LinkA href="#top">Conditions</LinkA>
          <button onClick={openConsent} className="transition-colors duration-500 hover:text-[#B5522E]">
            Cookies
          </button>
        </span>
        <button onClick={toTop} className="group flex items-center gap-[8px] font-medium text-[#1D1A17]">
          Retour en haut
          <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#1D1A17] text-[#F6F2EE] transition-transform duration-500 group-hover:-translate-y-[3px]">↑</span>
        </button>
      </div>
    </Artboard>
  )
}

/* --------------------------------------------------------------------------
   Mobile
   -------------------------------------------------------------------------- */
function FooterMobile() {
  return (
    <footer className="bg-[#F3EFE8] px-[20px] pb-[28px] pt-[56px] md:px-[40px] md:pt-[72px]">
      <div className="mx-auto max-w-[760px]">
        <Newsletter />
        <div className="mt-[40px] grid grid-cols-2 gap-[28px] md:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-[13px] font-medium text-[#1D1A17]/50">{col.title}</p>
              <ul className="mt-[12px] grid gap-[8px] text-[15px]">
                {col.links.map(([l, h]) => (
                  <li key={l}>
                    <LinkA href={h}>{l}</LinkA>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-[40px]">
          <GiantWord size={Math.min(useViewport().w * 0.24, 200)} />
        </div>
        <div className="mt-[20px] flex items-center justify-between border-t border-[#1D1A17]/10 pt-[16px] text-[12px] text-[#1D1A17]/55">
          <span className="flex items-center gap-[12px]">
            © 2026 Aurel Finance AG
            <button onClick={openConsent} className="underline underline-offset-2">
              Cookies
            </button>
          </span>
          <button onClick={toTop} className="font-medium text-[#1D1A17]">
            Retour en haut ↑
          </button>
        </div>
      </div>
    </footer>
  )
}

export default function Footer() {
  return <Responsive desktop={<FooterDesktop />} mobile={<FooterMobile />} />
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
  return <div className="font-['Inter_Tight',sans-serif] text-[#1D1A17] antialiased">{isDesktop ? desktop : mobile}</div>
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
