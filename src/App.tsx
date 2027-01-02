import Hero from './sections/Hero'
import Clients from './sections/Clients'
import About from './sections/About'
import Services from './sections/Services'
import Projects from './sections/Projects'
import Testimonials from './sections/Testimonials'
import Contact from './sections/Contact'
import Footer from './sections/Footer'
import Analytics from './components/Analytics'
import ConsentBanner from './components/ConsentBanner'
import { useI18n } from './i18n'

export default function App() {
  const { t } = useI18n()
  return (
    <>
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:fixed focus:left-[16px] focus:top-[16px] focus:z-[110] focus:rounded-full focus:bg-[#B5522E] focus:px-[20px] focus:py-[10px] focus:text-[14px] focus:font-medium focus:text-[#F6F3EF]"
      >
        {t.meta.skipLink}
      </a>
      <Hero />
      <Clients />
      <About />
      <Services />
      <Projects />
      <Testimonials />
      <Contact />
      <Footer />
      <Analytics />
      <ConsentBanner />
    </>
  )
}
