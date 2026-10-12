import { useLang } from '../i18n'
import { businessModules } from '../businessModules'
import Reveal from './ui/Reveal'

export default function IntegrationsCloud() {
  const { lang } = useLang()
  const isEs = lang === 'es'
  const copy = isEs
    ? {
        eyebrow: 'Integraciones',
        title: 'Conectado a las herramientas que ya usás',
        body: 'Simple no reemplaza tu operación: se conecta encima para que el staff trabaje con datos reales.',
      }
    : {
        eyebrow: 'Integrations',
        title: 'Connected to the tools you already use',
        body: 'Simple does not replace your operation: it connects on top so the staff works with real data.',
      }

  return (
    <section className="relative overflow-hidden bg-[var(--paper)] py-16 md:py-20 border-b border-black/[0.05]">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 text-center">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5b6370] m-0 mb-3">
            {copy.eyebrow}
          </p>
          <h2 className="text-[clamp(1.5rem,2.5vw,2rem)] font-semibold tracking-[-0.02em] text-[var(--ink)] m-0 mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            {copy.title}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#4b5563] m-0 max-w-[52ch] mx-auto mb-8">
            {copy.body}
          </p>
        </Reveal>

        <a className="text-link-v2" href="/#integraciones">{isEs ? 'Explorar ecommerce, pagos, CRM y datos' : 'Explore ecommerce, payments, CRM and data'} ↗</a>
        <p className="mt-5"><a className="text-link-v2" href="/#modulos">{isEs ? `Ver los ${businessModules.length} módulos y sus recorridos` : `See all ${businessModules.length} modules and workflows`} ↗</a></p>
      </div>
    </section>
  )
}
