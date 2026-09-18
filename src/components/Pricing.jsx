import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'

function Check({ accent }) {
  return (
    <span className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${accent ? 'bg-[#0f6cbd] text-white' : 'bg-[#eef4ff] text-[#0f6cbd]'}`} aria-hidden>
      <svg width="10" height="10" viewBox="0 0 14 14" fill="none">
        <path d="M3 7.5l2.5 2.5L11 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

export default function Pricing() {
  const { t } = useLang()
  const p = t.pricing

  return (
    <section id="precios" className="relative overflow-hidden border-b border-black/[0.05] bg-white py-20 md:py-28">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <SectionHeader center eyebrow={p.eyebrow} title={p.h2} para={p.para} className="!mb-8" />
        {p.anchor && (
          <p className="mx-auto mb-12 m-0 max-w-[720px] rounded-2xl border border-[#0f6cbd]/20 bg-[#eef4ff] px-6 py-4 text-center text-[0.95rem] font-medium text-[#0f172a] leading-relaxed">
            {p.anchor}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {p.tiers.map((tier, i) => {
            const featured = i === 0
            return (
              <div
                key={tier.tag}
                className={`flex flex-col rounded-2xl border p-7 ${
                  featured
                    ? 'border-[#0f6cbd]/30 bg-white shadow-[0_24px_60px_-20px_rgba(15,108,189,0.35)] ring-1 ring-[#0f6cbd]/15'
                    : 'border-black/[0.07] bg-[#fafbfd]'
                }`}
              >
                <span className={`inline-flex self-start rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] mb-5 ${
                  featured ? 'bg-[#0f6cbd] text-white' : 'bg-white border border-black/[0.08] text-[#64748b]'
                }`}>
                  {tier.tag}
                </span>
                <div className="flex items-baseline gap-1.5 mb-3 flex-wrap">
                  <span className="text-[2rem] font-semibold tracking-[-0.03em] text-[#0f172a] leading-none">{tier.price}</span>
                  {tier.unit && <span className="text-sm text-[#94a3b8]">{tier.unit}</span>}
                </div>
                <p className="text-[0.95rem] text-[#5b6577] leading-relaxed mb-7 m-0 min-h-14">{tier.desc}</p>
                <ul className="space-y-3 m-0 p-0 list-none mt-auto">
                  {tier.features.map((f) => (
                    <li key={f} className="text-[0.92rem] text-[#334155] leading-snug flex items-start gap-2.5">
                      <Check accent={featured} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        <p className="text-sm text-[#94a3b8] mt-10 mb-0 text-center">
          {p.footerText}
          <a href="/contacto" className="text-[#0f6cbd] font-semibold hover:text-[#115ea3]">
            {p.footerLink}
          </a>
        </p>
      </div>
    </section>
  )
}
