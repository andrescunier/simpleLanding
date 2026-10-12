import { useLang } from '../i18n'
import { useDemo } from '../demo/DemoContext'
import SectionHeader from './ui/SectionHeader'
import Button from './ui/Button'

function Check({ accent }) {
  return (
    <span className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${accent ? 'bg-[#0a7350] text-white' : 'bg-[#e8f7f0] text-[#0a7350]'}`} aria-hidden>
      <svg width="10" height="10" viewBox="0 0 14 14" fill="none">
        <path d="M3 7.5l2.5 2.5L11 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

export default function Pricing() {
  const { t, lang } = useLang()
  const { setSelection } = useDemo()
  const p = t.pricing

  return (
    <section id="precios" className="pricing-v3 relative overflow-hidden border-b border-black/[0.05] bg-white py-20 md:py-28">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <SectionHeader center eyebrow={p.eyebrow} title={p.h2} para={p.para} className="!mb-8" />
        <p className="pricing-scope-note">{lang === 'es' ? 'Cada propuesta define cuentas, conexiones, automatizaciones, consumo y puesta en marcha. No es uso ilimitado.' : 'Every proposal defines accounts, connections, automations, usage and setup. Usage is not unlimited.'}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {p.tiers.map((tier, i) => {
            const featured = i === 0
            return (
              <div
                key={tier.tag}
                className={`pricing-tier ${featured ? 'is-featured' : ''} flex flex-col rounded-2xl border p-7 ${
                  featured
                    ? 'border-[#0a7350]/30 bg-white shadow-[0_24px_60px_-20px_rgba(30,201,138,0.35)] ring-1 ring-[#0a7350]/15'
                    : 'border-black/[0.07] bg-[#f7f8f5]'
                }`}
              >
                <span className={`inline-flex self-start rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] mb-5 ${
                  featured ? 'bg-[#0a7350] text-white' : 'bg-white border border-black/[0.08] text-[#5b6370]'
                }`}>
                  {tier.tag}
                </span>
                <div className="flex items-baseline gap-1.5 mb-3 flex-wrap">
                  <span className="text-[2rem] font-semibold tracking-[-0.03em] text-[#10131a] leading-none">{tier.price}</span>
                  {tier.unit && <span className="text-sm text-[#6f7680]">{tier.unit}</span>}
                </div>
                <p className="text-[0.95rem] text-[#5b6577] leading-relaxed mb-7 m-0 min-h-14">{tier.desc}</p>
                <ul className="space-y-3 m-0 p-0 list-none mt-auto">
                  {tier.features.map((f) => (
                    <li key={f} className="text-[0.92rem] text-[#2b3038] leading-snug flex items-start gap-2.5">
                      <Check accent={featured} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button href="/contacto" onClick={() => {
                  if (Number.isInteger(i) && i >= 0 && i < p.tiers.length) {
                    setSelection(current => ({ ...current, planIndex: i }))
                  }
                }} variant={featured ? 'pill' : 'secondary'} className="mt-7 w-full">{lang === 'es' ? 'Consultar este plan' : 'Ask about this plan'}</Button>
              </div>
            )
          })}
        </div>

        <p className="text-sm text-[#6f7680] mt-10 mb-0 text-center">
          {p.footerText}
          <a href="/contacto" className="text-[#0a7350] font-semibold hover:text-[#085c40]">
            {p.footerLink}
          </a>
        </p>
      </div>
    </section>
  )
}
