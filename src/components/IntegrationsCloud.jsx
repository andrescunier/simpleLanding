import { useLang } from '../i18n'
import Reveal from './ui/Reveal'

const ES_TOOLS = [
  'ERP', 'CRM', 'WhatsApp', 'Ecommerce', 'Pasarela', 'BI', 'Marketplace', 'WMS',
  'Tango', 'Xubio', 'HubSpot', 'Mercado Libre', 'Shopify', 'Tiendanube', 'Meta Ads', 'Google Sheets',
]

const EN_TOOLS = [
  'ERP', 'CRM', 'WhatsApp', 'Ecommerce', 'Gateway', 'BI', 'Marketplace', 'WMS',
  'Tango', 'Xubio', 'HubSpot', 'Mercado Libre', 'Shopify', 'Tiendanube', 'Meta Ads', 'Google Sheets',
]

export default function IntegrationsCloud() {
  const { lang } = useLang()
  const isEs = lang === 'es'
  const tools = isEs ? ES_TOOLS : EN_TOOLS
  const copy = isEs
    ? {
        eyebrow: 'Integraciones',
        title: 'Conectado a las herramientas que ya usÃ¡s',
        body: 'Simple no reemplaza tu operaciÃ³n: se conecta encima para que el staff trabaje con datos reales.',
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

        <Reveal stagger={35} className="flex flex-wrap justify-center gap-2.5">
          {tools.map((tool) => (
            <span
              key={tool}
              className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-semibold text-[var(--ink)]"
            >
              <span className="inline-block h-2 w-2 rounded-[2px] bg-[var(--ink)]" aria-hidden="true" />
              {tool}
            </span>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
