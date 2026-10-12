import { useCallback, useEffect, useState } from 'react'
import BrandLogo from './BrandLogo'
import OperationVisual from './OperationVisual'

const TOTAL = 12

function usePrintMode() {
  const [print, setPrint] = useState(() =>
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('print'),
  )
  useEffect(() => {
    const onChange = () => setPrint(new URLSearchParams(window.location.search).has('print'))
    window.addEventListener('popstate', onChange)
    return () => window.removeEventListener('popstate', onChange)
  }, [])
  return print
}

function parseSlide(hash) {
  const m = hash.match(/^#\/pitch(?:\/(\d+))?/)
  if (!m) return 0
  const n = Number(m[1] || 1)
  return Math.min(TOTAL, Math.max(1, n)) - 1
}

function Shell({ dark, kicker, children }) {
  return (
    <section
      className={`pitch-shell relative flex w-full shrink-0 flex-col ${
        dark ? 'bg-[#080c12] text-white' : 'bg-[#FAFAF9] text-[#0F1419]'
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background: dark
            ? 'radial-gradient(ellipse 70% 48% at 50% 0%, rgba(30,201,138,0.22), transparent 62%), radial-gradient(ellipse 40% 28% at 88% 70%, rgba(16,185,129,0.08), transparent 68%)'
            : 'radial-gradient(ellipse 60% 40% at 10% 0%, rgba(30,201,138,0.06), transparent 55%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.85) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.85) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <header className="relative z-[1] flex items-center justify-between px-8 pt-6 md:px-14">
        <BrandLogo size="sm" dark={dark} />
        {kicker && (
          <span className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${dark ? 'text-white/60' : 'text-[#8B939E]'}`}>
            {kicker}
          </span>
        )}
      </header>
      <div className="relative z-[1] flex min-h-0 flex-1 flex-col justify-center px-8 py-8 md:px-14 md:py-10">
        {children}
      </div>
    </section>
  )
}

function Circuit() {
  const nodes = [
    { id: 'apis', label: 'APIs' },
    { id: 'fronts', label: 'Fronts' },
    { id: 'agentes', label: 'Agentes' },
    { id: 'brainiac', label: 'Brainiac' },
    { id: 'objetivo', label: 'Objetivo' },
  ]
  return (
    <div className="w-full">
      <div className="grid grid-cols-5 gap-2 md:gap-3">
        {nodes.map((n, i) => (
          <div key={n.id} className="flex min-w-0 flex-col items-center gap-2">
            <div
              className={`flex h-16 w-full items-center justify-center rounded-xl border px-2 text-center text-sm font-semibold tracking-tight md:h-20 md:text-base ${
                n.id === 'brainiac'
                  ? 'border-[#1ec98a]/50 bg-[#0f9f6c]/15 text-[#e8f7f0]'
                  : n.id === 'objetivo'
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
                    : 'border-white/15 bg-white/[0.04] text-white'
              }`}
            >
              {n.label}
            </div>
            {i < nodes.length - 1 && (
              <span className="hidden" />
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 hidden grid-cols-5 md:grid">
        {nodes.map((n, i) => (
          <div key={n.id} className="flex items-center justify-center">
            {i < nodes.length - 1 ? (
              <span className="h-px w-[70%] bg-gradient-to-r from-white/10 via-[#1ec98a]/50 to-white/10" />
            ) : (
              <span />
            )}
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-white/50">
        Los agentes no terminan en Brainiac: <span className="text-white/80">lo alimentan</span>. Brainiac no termina en sí mismo:{' '}
        <span className="text-emerald-200">apunta al objetivo del negocio</span>.
      </p>
    </div>
  )
}

function FrontsMap() {
  const left = ['Hotel · reserva directa', 'Tienda B2B · holding', 'Marketplace · AR / UY']
  const right = ['Fintech · préstamos', 'Retail · skate', 'Construcción · UY']
  return (
    <div className="mx-auto grid max-w-[820px] grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
      <ul className="m-0 grid grid-cols-1 gap-2 p-0 md:gap-3">
        {left.map((f) => (
          <li
            key={f}
            className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm font-medium text-white/80"
          >
            {f}
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-center justify-center">
        <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full border-2 border-[#1ec98a]/50 bg-[#0f9f6c]/10 text-center shadow-[0_0_60px_rgba(30,201,138,0.25)] md:h-44 md:w-44">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d9f5ea]/70">Un cerebro</span>
          <span className="mt-1 text-lg font-semibold text-white">Brainiac</span>
          <span className="mt-1 text-xs text-white/60">+ staff + APIs</span>
        </div>
      </div>
      <ul className="m-0 grid grid-cols-1 gap-2 p-0 md:gap-3">
        {right.map((f) => (
          <li
            key={f}
            className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm font-medium text-white/80"
          >
            {f}
          </li>
        ))}
        <li className="rounded-xl border border-dashed border-white/20 bg-transparent px-4 py-3 text-sm text-white/60">
          Campaña · RMA · el que el objetivo pida
        </li>
      </ul>
    </div>
  )
}

function SlideCover() {
  return (
    <Shell dark kicker="Pitch · v8">
      <div className="pitch-cover-grid"><div>
      <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#d9f5ea]/70">
        IA + data first
      </p>
      <h1 className="max-w-[18ch] text-[clamp(2.4rem,6.5vw,5.2rem)] font-semibold leading-[0.95] tracking-[-0.06em]">
        La IA del negocio.{' '}
        <span className="bg-gradient-to-r from-[#1ec98a] via-[#0f9f6c] to-emerald-300 bg-clip-text text-transparent">
          Se conecta, absorbe e integra.
        </span>
      </h1>
      <p className="mt-6 max-w-[38ch] text-xl font-semibold leading-snug tracking-tight text-white/90">
        Flujos, tablero y WhatsApp. Un cerebro.
      </p>
      <p className="mt-8 max-w-[640px] text-lg text-white/55">
        Se enchufa a tu ecosistema, absorbe lo que no suma e integra lo que falta — con datos y APIs.
      </p>
      <p className="mt-6 text-sm text-white/60">
        10 módulos en producción. Una API pública en vivo.
      </p>
      </div><OperationVisual kind="holding" /></div>
    </Shell>
  )
}

function SlideProblem() {
  const cards = [
    { t: 'Responder', d: 'WhatsApp, email, redes: el día se va en lo mismo.' },
    { t: 'Copiar datos', d: 'CRM, ERP, planillas: cada uno una verdad distinta.' },
    { t: 'Cobrar a mano', d: 'Perseguir pagos en lugar de construir relaciones.' },
    { t: 'Decidir a ojo', d: 'Proveedores y canales se eligen por costumbre.' },
  ]
  return (
    <Shell dark kicker="El problema">
      <h2 className="max-w-[18ch] text-[clamp(2rem,5vw,3.6rem)] font-semibold leading-[1.05] tracking-[-0.045em]">
        Tu gente hace el trabajo de las máquinas.
      </h2>
      <p className="mt-5 max-w-[640px] text-base text-white/55">
        No es un problema de talento. Es de asignación: el trabajo de staff se comió el tiempo del trabajo de valor.
      </p>
      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <article key={c.t} className="rounded-xl border border-white/10 bg-white/[0.04] p-5">
            <h3 className="mb-2 text-base font-semibold text-white">{c.t}</h3>
            <p className="m-0 text-sm leading-relaxed text-white/50">{c.d}</p>
          </article>
        ))}
      </div>
    </Shell>
  )
}

function SlideThesis() {
  return (
    <Shell dark kicker="La tesis">
      <h2 className="max-w-[20ch] text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.045em]">
        Taylor para los agentes.{' '}
        <span className="text-[#1ec98a]">Maslow para las personas.</span>
      </h2>
      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-white/[0.04] p-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/60">Staff digital</p>
          <p className="m-0 text-lg leading-relaxed text-white/75">
            Estudiar la tarea, estandarizarla, medirla. Brainiac planifica. Los agentes ejecutan — y al ejecutar, alimentan a Brainiac.
          </p>
        </article>
        <article className="rounded-xl border border-white/10 bg-white/[0.04] p-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/60">Tu gente</p>
          <p className="m-0 text-lg leading-relaxed text-white/75">
            Cuando la base operativa está cubierta, las personas suben: empatía, criterio, producto, relaciones, estrategia.
          </p>
        </article>
      </div>
      <p className="mt-8 text-sm text-white/60">
        Taylor deshumanizó el trabajo porque lo aplicó sobre personas. Simple lo humaniza porque lo aplica sobre agentes.
      </p>
    </Shell>
  )
}

function SlideStaff() {
  const rows = [
    ['Andi · ERP', 'Ops · gestión'],
    ['Francisco', 'Mystery shopper'],
    ['Nicolás', 'Ventas'],
    ['Mateo', 'Hotelería'],
    ['Hermes', 'Ingeniería'],
    ['Augusto', 'Ops hub'],
    ['Sofía', 'Contenido'],
    ['Tomás', 'Auditoría'],
    ['Clara', 'Cumplimiento'],
    ['María Eugenia', 'Normativa'],
  ]
  return (
    <Shell dark kicker="Staff digital">
      <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-semibold tracking-[-0.045em]">
        Puestos. No bots.
      </h2>
      <p className="mt-4 max-w-[620px] text-base text-white/55">
        Cada agente tiene ficha de puesto: objetivo, herramientas, límites e indicadores. Gana autonomía como cualquier empleado.
      </p>
      <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {rows.map(([name, role]) => (
          <article key={name} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <p className="m-0 text-sm font-semibold text-white">{name}</p>
            <p className="m-0 mt-0.5 text-xs text-white/60">{role}</p>
          </article>
        ))}
      </div>
    </Shell>
  )
}

function SlideCircuit() {
  return (
    <Shell dark kicker="El circuito">
      <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-semibold tracking-[-0.045em]">
        APIs → fronts → agentes → Brainiac → objetivo.
      </h2>
      <p className="mt-4 max-w-[680px] text-base text-white/55">
        Simple no es un chatbot con integraciones. Es un circuito cerrado cuyo único destino es el objetivo del negocio.
      </p>
      <div className="mt-10">
        <Circuit />
      </div>
    </Shell>
  )
}

function SlideFronts() {
  return (
    <Shell dark kicker="Un cerebro, N fronts">
      <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-semibold tracking-[-0.045em]">
        Un ecosistema único. Los fronts que el objetivo pida.
      </h2>
      <p className="mt-4 max-w-[680px] text-base text-white/55">
        9 rubros en producción. 2 países en un marketplace. 3 caras en un holding. Gracias a las APIs, componés la operación de <em>tu</em> negocio — no un molde — sin duplicar el cerebro ni el staff.
      </p>
      <div className="mt-10">
        <FrontsMap />
      </div>
    </Shell>
  )
}

function SlideBrainiac() {
  const steps = [
    { n: '01', t: 'El hecho', d: 'Digital o físico: depósito, habitación, factura, hilo. Si existe, Simple se enchufa.' },
    { n: '02', t: 'Determinístico primero', d: 'Se consulta. No se inventa. Si no hay dato, se dice.' },
    { n: '03', t: 'IA cuando amerita', d: 'Lenguaje, comparación, criterio. Brainiac decide esa frontera.' },
  ]
  return (
    <Shell dark kicker="Brainiac">
      <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-semibold tracking-[-0.045em]">
        Brainiac es la IA de Simple.
      </h2>
      <p className="mt-4 max-w-[640px] text-base text-white/55">
        El cerebro del producto. Come de todos los hechos de la operación. Usa modelos cuando amerita — no para calcular un stock.
      </p>
      <div className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-3">
        {steps.map((s) => (
          <article key={s.n} className="rounded-xl border border-white/10 bg-white/[0.04] p-5">
            <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-[#1ec98a]">{s.n}</p>
            <h3 className="mb-2 text-lg font-semibold text-white">{s.t}</h3>
            <p className="m-0 text-sm leading-relaxed text-white/50">{s.d}</p>
          </article>
        ))}
      </div>
    </Shell>
  )
}

function SlideHuman() {
  const items = [
    'Lenguaje natural, no menús',
    'El tono de tu marca',
    'Contexto que no se pierde',
    'Continuidad IA ↔ humano',
    'Escalamiento a tiempo',
    'El estándar del mejor empleado',
  ]
  return (
    <Shell dark kicker="Comunicación">
      <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-semibold tracking-[-0.045em]">
        El mundo es humano.
      </h2>
      <p className="mt-4 max-w-[640px] text-base text-white/55">
        Hablar con la IA y hablar con un humano es una misma conversación, sin costuras. Toda interfaz pasa una prueba: ¿la firmaría el mejor empleado de tu empresa?
      </p>
      <div className="mt-10 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <p key={item} className="m-0 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/75">
            {item}
          </p>
        ))}
      </div>
    </Shell>
  )
}

function SlideHonest() {
  return (
    <Shell dark kicker="Honestidad técnica">
      <h2 className="text-[clamp(1.8rem,4.4vw,3rem)] font-semibold tracking-[-0.04em]">
        La IA interpreta y decide.{' '}
        <span className="text-emerald-300">La automatización ejecuta.</span>
      </h2>
      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-[#1ec98a]/30 bg-[#0f9f6c]/10 p-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1ec98a]">IA — Brainiac</p>
          <ul className="m-0 space-y-2 p-0 text-sm leading-relaxed text-white/70">
            <li>Decide si alcanza un hecho o hace falta el modelo</li>
            <li>Compara alternativas con evidencia</li>
            <li>Decide cuándo escalar a una persona</li>
          </ul>
        </article>
        <article className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-300">Automatización</p>
          <ul className="m-0 space-y-2 p-0 text-sm leading-relaxed text-white/70">
            <li>Consulta depósito, habitación, factura, obra</li>
            <li>Registra, cobra, sincroniza, avisa</li>
            <li>Si el hecho existe, no pasa por el modelo</li>
          </ul>
        </article>
      </div>
      <p className="mt-8 text-sm text-white/60">
        Te decimos cuál es cuál. La diferencia define confianza, costo y control.
      </p>
    </Shell>
  )
}

function SlideHire() {
  const steps = ['Descubrir', 'Conectar', 'Parametrizar', 'Activar', 'Medir', 'Ascender']
  return (
    <Shell dark kicker="Implementación">
      <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-semibold tracking-[-0.045em]">
        Contratás staff, no instalás software.
      </h2>
      <p className="mt-4 max-w-[640px] text-base text-white/55">
        Onboarding laboral: período de prueba, evaluación de desempeño, promoción por mérito. El go-live es el primer día de trabajo.
      </p>
      <div className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-6">
        {steps.map((s, i) => (
          <article key={s} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-4 text-center">
            <p className="m-0 text-xs font-semibold text-[#1ec98a]">{String(i + 1).padStart(2, '0')}</p>
            <p className="m-0 mt-2 text-sm font-medium text-white">{s}</p>
          </article>
        ))}
      </div>
    </Shell>
  )
}

function SlidePricing() {
  const tiers = [
    { tag: 'Cloud', price: 'Desde USD 200 /mes', d: 'Infraestructura Simple y staff. Cupo, excedentes, alcance y puesta en marcha a confirmar en la propuesta.' },
    { tag: 'On-premise', price: 'A medida', d: 'En tu entorno. Datos y red bajo tu control.' },
    { tag: 'Grandes cuentas', price: '% por transacción', d: 'El costo se alinea al resultado, no a una licencia fija.' },
  ]
  return (
    <Shell dark kicker="Modelo">
      <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-semibold tracking-[-0.045em]">
        Contratás staff, no licencias.
      </h2>
      <p className="mt-4 max-w-[640px] text-base text-white/55">
        Empezás en cloud. On-prem y porcentaje cuando hay volumen o compliance.
      </p>
      <div className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-3">
        {tiers.map((t) => (
          <article key={t.tag} className="rounded-xl border border-white/10 bg-white/[0.04] p-6">
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#1ec98a]">{t.tag}</p>
            <p className="mb-3 text-xl font-semibold text-white">{t.price}</p>
            <p className="m-0 text-sm leading-relaxed text-white/50">{t.d}</p>
          </article>
        ))}
      </div>
    </Shell>
  )
}

function SlideClose() {
  return (
    <Shell dark kicker="Siguiente paso">
      <h2 className="max-w-[16ch] text-[clamp(2.2rem,5.5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.05em]">
        Diseñemos tu primer puesto digital.
      </h2>
      <p className="mt-6 max-w-[560px] text-lg text-white/55">
        Contanos qué objetivo querés cumplir. Te mostramos el circuito sobre tu operación real.
      </p>
      <p className="mt-10 text-sm font-medium text-white/70">simple.cumar.com.ar</p>
      <p className="mt-2 text-sm text-white/35">
        Un solo objetivo: el de tu negocio. Los agentes alimentan a Brainiac.
      </p>
    </Shell>
  )
}

const SLIDES = [
  SlideCover,
  SlideProblem,
  SlideThesis,
  SlideStaff,
  SlideCircuit,
  SlideFronts,
  SlideBrainiac,
  SlideHuman,
  SlideHonest,
  SlideHire,
  SlidePricing,
  SlideClose,
]

export default function PitchDeck() {
  const print = usePrintMode()
  const [index, setIndex] = useState(() =>
    typeof window !== 'undefined' ? parseSlide(window.location.hash) : 0,
  )

  const go = useCallback((next) => {
    const clamped = Math.min(SLIDES.length - 1, Math.max(0, next))
    setIndex(clamped)
    window.location.hash = `#/pitch/${clamped + 1}`
  }, [])

  useEffect(() => {
    const onHash = () => setIndex(parseSlide(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (print) return undefined
    const onKey = (e) => {
      if (e.target instanceof Element && e.target.closest('button, a, input, textarea, select')) return
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault()
        go(index + 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        go(index - 1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        go(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        go(SLIDES.length - 1)
      } else if (e.key === 'Escape') {
        window.location.hash = '#'
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, index, print])

  if (print) {
    return (
      <div className="bg-[#080c12]">
        {SLIDES.map((Slide, i) => (
          <div key={i} className="print-slide">
            <Slide />
          </div>
        ))}
      </div>
    )
  }

  const Slide = SLIDES[index]

  return (
    <div className="relative min-h-[100dvh] bg-[#080c12]">
      <Slide />
      <nav aria-label="Diapositivas" className="pitch-controls pointer-events-none inset-x-0 bottom-0 z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <a
          href="/"
          className="pointer-events-auto text-xs text-white/60 transition-colors hover:text-white/80"
        >
          ← Landing
        </a>
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => go(index - 1)}
            className="rounded-md border border-white/15 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10"
            disabled={index === 0}
          >
            Anterior
          </button>
          <span className="min-w-[3.5rem] text-center text-xs tabular-nums text-white/60">
            {index + 1} / {SLIDES.length}
          </span>
          <button
            type="button"
            onClick={() => go(index + 1)}
            className="rounded-md border border-white/15 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10"
            disabled={index === SLIDES.length - 1}
          >
            Siguiente
          </button>
        </div>
      </nav>
    </div>
  )
}
