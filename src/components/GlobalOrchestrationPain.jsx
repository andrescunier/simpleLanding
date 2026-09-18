import { useLang } from '../i18n'
import PitchBackdrop from './PitchBackdrop'
import Button from './ui/Button'

function RegionCard({ title, context, bullets, tone }) {
  const toneClass = tone === 'emerald'
    ? 'border-emerald-300/28 bg-emerald-400/[0.06]'
    : tone === 'amber'
      ? 'border-amber-300/30 bg-amber-400/[0.06]'
      : 'border-[#1ec98a]/28 bg-[#1ec98a]/[0.06]'

  return (
    <article className={`rounded-2xl border p-5 sm:p-6 ${toneClass}`}>
      <h3 className="text-white text-xl tracking-[-0.02em] mb-2 m-0">{title}</h3>
      <p className="text-white/62 text-sm leading-relaxed m-0 mb-4">{context}</p>
      <ul className="m-0 p-0 list-none space-y-2.5">
        {bullets.map((item) => (
          <li key={item} className="text-sm text-white/76 leading-relaxed flex items-start gap-2.5">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-white/80 shrink-0" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

export default function GlobalOrchestrationPain() {
  const { lang } = useLang()
  const isEs = lang === 'es'

  const content = isEs
    ? {
        eyebrow: 'El problema global PYME',
        title: 'No falta software. Falta poder manejar el negocio sin caos de canales y flujos.',
        para: 'En America, Africa y Asia, miles de PYMES ya venden por varios canales. El bloqueo no es abrir otro canal: es manejar WhatsApp, tienda, ERP, cobranzas y operacion diaria sin perder contexto ni cometer errores.',
        regions: [
          {
            title: 'America Latina',
            context: 'Muchos canales comerciales y procesos operativos fragmentados.',
            bullets: [
              'WhatsApp, redes, marketplace y punto de venta sin un cerebro comun',
              'Stock y cobros desalineados entre front y backoffice',
              'Equipo humano apagando incendios en vez de decidir',
            ],
            tone: 'blue',
          },
          {
            title: 'Africa',
            context: 'Alta variacion operativa y fuerte dependencia de mensajeria movil.',
            bullets: [
              'Flujos manuales para confirmar pagos, entregas y disponibilidad',
              'Datos en planillas, chats y sistemas que no se sincronizan',
              'Escalamiento dificil cuando crecen volumen y geografia',
            ],
            tone: 'emerald',
          },
          {
            title: 'Asia',
            context: 'Gran velocidad de negocio con complejidad multicanal y multi-entidad.',
            bullets: [
              'Operacion en paralelo entre B2C, B2B y distribuidores',
              'Silos por unidad, pais o plataforma sin trazabilidad comun',
              'Cuellos de botella por procesos mal secuenciados',
            ],
            tone: 'amber',
          },
        ],
        closing: 'Simple nace para ayudarte a llevar ese negocio: la IA que maneja tu empresa, absorbe fricción, conecta sistemas y deja a las personas en trabajo de valor.',
        cta: 'Quiero que Simple me ayude a llevar mi negocio',
      }
    : {
        eyebrow: 'Global SME problem',
        title: 'The issue is not software scarcity. It is managing the business across messy channels and flows.',
        para: 'Across the Americas, Africa, and Asia, many SMEs already sell through multiple channels. The bottleneck is not opening one more channel: it is managing WhatsApp, storefronts, ERP, collections, and daily operations without losing context or introducing errors.',
        regions: [
          {
            title: 'Americas',
            context: 'Many commercial channels with fragmented operational processes.',
            bullets: [
              'WhatsApp, social, marketplace, and POS without a shared brain',
              'Stock and collections misaligned between front and backoffice',
              'Human teams firefighting instead of deciding',
            ],
            tone: 'blue',
          },
          {
            title: 'Africa',
            context: 'High operating variability with strong dependency on mobile messaging.',
            bullets: [
              'Manual flows to confirm payments, deliveries, and availability',
              'Data spread across sheets, chats, and disconnected systems',
              'Hard scaling as volume and geography expand',
            ],
            tone: 'emerald',
          },
          {
            title: 'Asia',
            context: 'Business speed with multi-channel and multi-entity complexity.',
            bullets: [
              'Parallel operations across B2C, B2B, and distributors',
              'Silos by unit, country, or platform with no shared traceability',
              'Bottlenecks from poorly sequenced processes',
            ],
            tone: 'amber',
          },
        ],
        closing: 'Simple exists to help run that business: the AI that runs your company, absorbs friction, connects systems, and keeps people focused on high-value work.',
        cta: 'I want Simple to help run my business',
      }

  return (
    <section className="relative overflow-hidden bg-[#08101b] py-16 md:py-20 border-y border-white/10">
      <PitchBackdrop />
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="max-w-[880px] mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60 m-0 mb-3">
            {content.eyebrow}
          </p>
          <h2 className="text-[clamp(1.85rem,3.8vw,3rem)] leading-[1.03] tracking-[-0.04em] text-white m-0 mb-4">
            {content.title}
          </h2>
          <p className="text-white/66 text-[1.03rem] leading-[1.72] m-0 max-w-[70ch]">
            {content.para}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 md:gap-4.5">
          {content.regions.map((region) => (
            <RegionCard
              key={region.title}
              title={region.title}
              context={region.context}
              bullets={region.bullets}
              tone={region.tone}
            />
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-white/15 bg-white/[0.05] p-5 sm:p-6">
          <p className="m-0 text-white text-[1.02rem] leading-relaxed max-w-[70ch]">{content.closing}</p>
          <div className="mt-5">
            <Button href="/contacto" variant="pill">{content.cta}</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
