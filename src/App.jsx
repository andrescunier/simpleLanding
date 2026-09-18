import { lazy, Suspense, useEffect, useState } from 'react'
import { LangProvider, useLang } from './i18n'
import Header from './components/Header'
import Hero from './components/Hero'
import Footer from './components/Footer'
import MobileCtaBar from './components/MobileCtaBar'
import HomeStaffPreview from './components/HomeStaffPreview'
import HomePillars from './components/HomePillars'
import HomeFaq from './components/HomeFaq'
import HomeClosingCta from './components/HomeClosingCta'
import HomeProof from './components/HomeProof'
import HomeShowcase from './components/HomeShowcase'

// Páginas secundarias: code-split (no pesan en el home)
const HomeStories = lazy(() => import('./components/HomeStories'))
const HomeConcepts = lazy(() => import('./components/HomeConcepts'))
const Channels = lazy(() => import('./components/Channels'))
const IntegrationsCloud = lazy(() => import('./components/IntegrationsCloud'))
const Problem = lazy(() => import('./components/Problem'))
const Thesis = lazy(() => import('./components/Thesis'))
const Solution = lazy(() => import('./components/Solution'))
const Fronts = lazy(() => import('./components/Fronts'))
const Brainiac = lazy(() => import('./components/Brainiac'))
const Human = lazy(() => import('./components/Human'))
const Team = lazy(() => import('./components/Team'))
const Actors = lazy(() => import('./components/Actors'))
const ActorPage = lazy(() => import('./components/ActorPage'))
const CasePage = lazy(() => import('./components/CasePage'))
const UseCases = lazy(() => import('./components/UseCases'))
const Pricing = lazy(() => import('./components/Pricing'))
const Contact = lazy(() => import('./components/Contact'))
const PitchDeck = lazy(() => import('./components/PitchDeck'))
const PageIntro = lazy(() => import('./components/PageIntro'))
const Dashboard = lazy(() => import('./components/Dashboard'))
const PlatformReportsAlerts = lazy(() => import('./components/PlatformReportsAlerts'))
const SimpleBotsHub = lazy(() => import('./components/SimpleBotsHub'))
const StaffGovernance = lazy(() => import('./components/StaffGovernance'))
const LegalPage = lazy(() => import('./components/LegalPage'))

function normalizePath(pathname) {
  if (!pathname) return '/'
  const clean = pathname.replace(/\/+$/, '')
  return clean || '/'
}

function usePathRoute() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname))
  useEffect(() => {
    const onChange = () => setPath(normalizePath(window.location.pathname))
    window.addEventListener('popstate', onChange)
    return () => window.removeEventListener('popstate', onChange)
  }, [])
  return path
}

function useInAppNavigation() {
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented) return
      if (e.button !== 0) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return

      const target = e.target instanceof Element ? e.target.closest('a[href]') : null
      if (!target) return
      if (target.getAttribute('target') === '_blank') return
      if (target.hasAttribute('download')) return

      const href = target.getAttribute('href') || ''
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return

      let url
      try {
        url = new URL(href, window.location.origin)
      } catch {
        return
      }

      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname) return

      e.preventDefault()
      window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`)
      window.dispatchEvent(new PopStateEvent('popstate'))
      window.scrollTo({ top: 0, behavior: 'auto' })
    }

    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
}

function HomePage() {
  // Home corto: una idea por bloque. Stories/Concepts viven en /plataforma.
  return (
    <>
      <Hero />
      <HomeProof />
      <HomeStaffPreview />
      <HomeShowcase />
      <HomePillars />
      <HomeFaq />
      <HomeClosingCta />
    </>
  )
}

function StrategyPage({ isEs }) {
  return (
    <>
      <PageIntro
        eyebrow={isEs ? 'Enfoque' : 'Approach'}
        title={isEs ? 'Diseño de operación: máquinas abajo, personas arriba.' : 'Operational design: machines below, people above.'}
        description={isEs
          ? 'Simple aplica Taylor y Maslow para ayudarte a llevar tu PYME: lo repetitivo lo maneja la IA y tu equipo se queda con decisiones de valor.'
          : 'Simple applies Taylor and Maslow to run SMEs: we map repeatable work, absorb it with digital staff, and keep your team focused on high-impact decisions.'}
        highlights={isEs ? ['Taylor + Maslow', 'Data first', 'Operación trazable'] : ['Taylor + Maslow', 'Data first', 'Traceable operations']}
        ctaPrimary={isEs ? 'Ver plataforma' : 'See platform'}
        ctaPrimaryHref="/plataforma"
        ctaSecondary={isEs ? 'Solicitar reunión' : 'Request meeting'}
        ctaSecondaryHref="/contacto"
      />
      <Problem />
      <Thesis />
    </>
  )
}

function PlatformPage({ isEs }) {
  return (
    <>
      <PageIntro
        eyebrow={isEs ? 'Plataforma' : 'Platform'}
        title={isEs ? 'Una arquitectura para operar, no para mostrar demos.' : 'An architecture made to operate, not to show demos.'}
        description={isEs
          ? 'Un tablero con toda tu empresa, reportes y alertas proactivas, y un staff digital que atiende todos tus canales conectado a los sistemas que ya usás.'
          : 'One dashboard with your whole company, reports and proactive alerts, and a digital staff that covers every channel, connected to the systems you already use.'}
        highlights={isEs ? ['SimpleDash + reportes', 'Alertas proactivas', 'Todos los canales'] : ['SimpleDash + reports', 'Proactive alerts', 'Every channel']}
        ctaPrimary={isEs ? 'Ver casos' : 'See cases'}
        ctaPrimaryHref="/casos"
        ctaSecondary={isEs ? 'Hablar con el equipo' : 'Talk to the team'}
        ctaSecondaryHref="/contacto"
      />
      <Dashboard />
      <PlatformReportsAlerts />
      <HomeStories />
      <HomeConcepts />
      <Channels compact />
      <IntegrationsCloud />
      <SimpleBotsHub compact />
      <Solution />
      <Fronts />
      <Brainiac />
      <Human />
    </>
  )
}

function StaffPage({ isEs }) {
  return (
    <>
      <PageIntro
        eyebrow={isEs ? 'Staff digital' : 'Digital staff'}
        title={isEs ? 'Empleados IA para el trabajo de todos los días.' : 'AI employees for everyday work.'}
        description={isEs
          ? 'No son bots sueltos: cada uno tiene un puesto (ventas, stock, cobranzas, hotel). Atienden a tus clientes, consultan tus sistemas y le pasan a tu gente lo que necesita una persona.'
          : 'Not loose bots: each one has a job (sales, stock, collections, hotel). They serve your customers, query your systems, and hand off to your people when a human is needed.'}
        highlights={isEs ? ['Todos los canales', 'Escalamiento humano', 'Incluidos en Simple'] : ['Every channel', 'Human escalation', 'Included with Simple']}
        ctaPrimary={isEs ? 'Solicitar reunión' : 'Request meeting'}
        ctaPrimaryHref="/contacto"
        ctaSecondary={isEs ? 'Ver plataforma' : 'See platform'}
        ctaSecondaryHref="/plataforma"
      />
      <StaffGovernance />
      <Actors />
      <Team />
    </>
  )
}

function CasesPage({ isEs }) {
  return (
    <>
      <PageIntro
        eyebrow={isEs ? 'Casos' : 'Cases'}
        title={isEs ? 'Resultados operativos con evidencia.' : 'Operational results with evidence.'}
        description={isEs
          ? 'Mostramos mejoras medibles en tiempo, error y capacidad de gestion. Cada caso muestra cómo Simple ayuda a llevar mejor el negocio.'
          : 'We show measurable improvements in time, error rates, and SME operational capacity. Each case documents how digital staff integrated with real systems.'}
        highlights={isEs ? ['B2B y B2C', 'Cross-border', 'KPIs verificables'] : ['B2B and B2C', 'Cross-border', 'Verifiable KPIs']}
        ctaPrimary={isEs ? 'Hablar con ventas' : 'Talk to sales'}
        ctaPrimaryHref="/contacto"
        ctaSecondary={isEs ? 'Ver staff' : 'See staff'}
        ctaSecondaryHref="/staff"
      />
      <UseCases />
    </>
  )
}

function PricingPage({ isEs }) {
  return (
    <>
      <PageIntro
        eyebrow={isEs ? 'Precio y condiciones' : 'Pricing and terms'}
        title={isEs ? 'Estructura comercial clara para crecer sin sorpresas.' : 'Clear commercial structure to scale without surprises.'}
        description={isEs
          ? 'Definimos etapas y alcance para que empieces rápido a manejar mejor tu operación, sin frenar al equipo ni rehacer sistemas.'
          : 'We define stages, scope, and terms for SME operations from day one. The proposal prioritizes real impact and fast adoption.'}
        highlights={isEs ? ['Staff incluido', 'Escalado por etapas', 'Métricas de valor'] : ['Staff included', 'Phased scaling', 'Value metrics']}
        ctaPrimary={isEs ? 'Solicitar propuesta' : 'Request proposal'}
        ctaPrimaryHref="/contacto"
        ctaSecondary={isEs ? 'Ver casos' : 'See cases'}
        ctaSecondaryHref="/casos"
      />
      <Pricing />
    </>
  )
}

function ContactPage() {
  return <Contact />
}

function Router() {
  const { t, lang } = useLang()
  useInAppNavigation()
  const path = usePathRoute()
  const isEs = lang === 'es'

  const actorId = path.startsWith('/actor/') ? path.slice('/actor/'.length) : null
  const actor = actorId ? t.actors.list.find(a => a.id === actorId) : null

  const caseId = path.startsWith('/casos/') ? path.slice('/casos/'.length) : null
  const story = caseId
    ? (t.useCases.stories || []).find(s => s.id === caseId)
    : null

  const isPitch = path.startsWith('/pitch')
  const subpage = actor || story
  const hideMobileCta = isPitch

  useEffect(() => {
    if (isPitch || subpage || path !== '/') {
      window.scrollTo({ top: 0 })
      return
    }
  }, [path, subpage, isPitch])

  if (isPitch) {
    return (
      <Suspense fallback={null}>
        <PitchDeck />
      </Suspense>
    )
  }

  let content = <HomePage />
  if (actor) {
    content = <ActorPage actor={actor} />
  } else if (story) {
    content = <CasePage story={story} />
  } else if (path === '/enfoque') {
    content = <StrategyPage isEs={isEs} />
  } else if (path === '/plataforma') {
    content = <PlatformPage isEs={isEs} />
  } else if (path === '/staff') {
    content = <StaffPage isEs={isEs} />
  } else if (path === '/casos') {
    content = <CasesPage isEs={isEs} />
  } else if (path === '/precios') {
    content = <PricingPage isEs={isEs} />
  } else if (path === '/contacto') {
    content = <ContactPage />
  } else if (path === '/privacidad' || path === '/privacy') {
    content = <LegalPage kind="privacy" />
  } else if (path === '/terminos' || path === '/terms') {
    content = <LegalPage kind="terms" />
  }

  return (
    <>
      <Header />
      <main className="relative min-w-0 overflow-x-hidden pb-20 md:pb-0">
        <div className="relative z-[1]">
          <Suspense fallback={<div className="min-h-[60vh]" aria-hidden="true" />}>{content}</Suspense>
        </div>
      </main>
      <Footer />
      <MobileCtaBar hidden={hideMobileCta} />
    </>
  )
}

export default function App() {
  return (
    <LangProvider>
      <Router />
    </LangProvider>
  )
}
