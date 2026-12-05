import { lazy, Suspense, useEffect, useState } from 'react'
import { LangProvider, useLang } from './i18n'
import Header from './components/Header'
import Hero from './components/Hero'
import Footer from './components/Footer'
import { DemoProvider, DemoLauncher } from './demo/DemoContext'
import HomeStaffPreview from './components/HomeStaffPreview'
import HomeFaq from './components/HomeFaq'
import HomeClosingCta from './components/HomeClosingCta'
import HomeRail from './components/HomeRail'
import HomeShowcase from './components/HomeShowcase'
import HomeIntelligence from './components/HomeIntelligence'
import OperationVisual from './components/OperationVisual'
import FitMap from './components/FitMap'
import IntegrationExplorer from './components/IntegrationExplorer'
import OperationsScale from './components/OperationsScale'
import BusinessModuleExplorer from './components/BusinessModuleExplorer'
import { siteMetadata } from './siteMetadata'

// Páginas secundarias: code-split (no pesan en el home)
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
      <FitMap />
      <HomeIntelligence />
      <HomeShowcase />
      <HomeStaffPreview />
      <OperationsScale />
      <BusinessModuleExplorer />
      <IntegrationExplorer />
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
        art={<OperationVisual kind="holding" />}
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
        title={isEs ? 'El trabajo conectado. La operación a la vista.' : 'Connected work. Operations in view.'}
        description={isEs
          ? 'Un tablero con toda tu empresa, reportes y alertas proactivas, y un staff digital que atiende todos tus canales conectado a los sistemas que ya usás.'
          : 'One dashboard with your whole company, reports and proactive alerts, and a digital staff that covers every channel, connected to the systems you already use.'}
        highlights={isEs ? ['SimpleDash + reportes', 'Alertas proactivas', 'Todos los canales'] : ['SimpleDash + reports', 'Proactive alerts', 'Every channel']}
        ctaPrimary={isEs ? 'Ver casos' : 'See cases'}
        ctaPrimaryHref="/casos"
        ctaSecondary={isEs ? 'Hablar con el equipo' : 'Talk to the team'}
        ctaSecondaryHref="/contacto"
        art={<OperationVisual kind="retail" />}
      />
      <Dashboard />
      <PlatformReportsAlerts />
      <IntegrationsCloud />
      <Fronts />
      <details className="platform-depth"><summary>{isEs ? 'Explorar arquitectura, canales y supervisión' : 'Explore architecture, channels and oversight'} <span aria-hidden="true">＋</span></summary>
        <Channels compact />
        <SimpleBotsHub compact />
        <Solution />
        <Brainiac />
        <Human />
      </details>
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
      <Actors />
      <StaffGovernance />
      <Team />
    </>
  )
}

function CasesPage({ isEs }) {
  return (
    <>
      <PageIntro
        eyebrow={isEs ? 'Casos' : 'Cases'}
        title={isEs ? 'Un mismo equipo. Distintas formas de trabajar.' : 'One team. Different ways of working.'}
        description={isEs
          ? 'Explorá los recorridos por rubro: qué información entra, qué prepara el staff y dónde decide tu equipo.'
          : 'Explore workflows by industry: what information comes in, what the staff prepares and where your team decides.'}
        highlights={isEs ? ['Recorridos por rubro', 'Sistemas conectados', 'Supervisión humana'] : ['Industry workflows', 'Connected systems', 'Human oversight']}
        ctaPrimary={isEs ? 'Hablar con ventas' : 'Talk to sales'}
        ctaPrimaryHref="/contacto"
        ctaSecondary={isEs ? 'Ver staff' : 'See staff'}
        ctaSecondaryHref="/staff"
        art={<OperationVisual kind="hoteleria" />}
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
  const hideDemo = isPitch || path === '/contacto' || ['/privacidad', '/privacy', '/terminos', '/terms'].includes(path)

  useEffect(() => {
    const meta = siteMetadata[isEs ? 'es' : 'en']
    const section = ['/privacidad', '/privacy'].includes(path) ? meta.privacy : ['/terminos', '/terms'].includes(path) ? meta.terms : null
    const title = section ? `${section} · ${meta.title}` : meta.title
    document.title = title
    for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
      document.querySelector(selector)?.setAttribute('content', title)
    }
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      document.querySelector(selector)?.setAttribute('content', meta.description)
    }
  }, [path, isEs])

  useEffect(() => {
    if (window.location.hash && !isPitch) {
      let id
      try { id = decodeURIComponent(window.location.hash.slice(1)) } catch { return }
      const scroll = () => {
        const target = document.getElementById(id)
        if (!target) return false
        target.scrollIntoView({ behavior: 'instant', block: 'start' })
        return true
      }
      if (scroll()) return
      const observer = new MutationObserver(() => { if (scroll()) observer.disconnect() })
      observer.observe(document.body, { childList: true, subtree: true })
      return () => observer.disconnect()
    }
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
      <a className="skip-content" href="#main-content">{isEs ? 'Saltar al contenido' : 'Skip to content'}</a>
      <Header />
      {path === '/' && <HomeRail />}
      <main id="main-content" tabIndex={-1} className="relative min-w-0 overflow-x-hidden">
        <div className="relative z-[1]">
          <Suspense fallback={<div className="min-h-[60vh]" aria-hidden="true" />}>{content}</Suspense>
        </div>
      </main>
      <Footer />
      {!hideDemo && <DemoLauncher />}
    </>
  )
}

export default function App() {
  return (
    <LangProvider>
      <DemoProvider><Router /></DemoProvider>
    </LangProvider>
  )
}
