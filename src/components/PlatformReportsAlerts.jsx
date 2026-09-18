import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import PitchCard from './ui/PitchCard'

export default function PlatformReportsAlerts() {
  const { t } = useLang()
  const { reports, alerts } = t.platformOps

  return (
    <section className="relative overflow-hidden border-y border-black/[0.05] bg-[#f6f7fb] py-20 md:py-28">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          <div>
            <SectionHeader
              eyebrow={reports.eyebrow}
              title={reports.title}
              para={reports.para}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8">
              {reports.items.map((item) => (
                <PitchCard key={item.title} className="p-5 h-full">
                  <h3 className="text-[0.95rem] font-semibold text-text-primary m-0 mb-1.5 tracking-[-0.01em]">{item.title}</h3>
                  <p className="text-[0.85rem] leading-relaxed text-text-secondary m-0 mb-3">{item.body}</p>
                  {item.tags && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span key={tag} className="text-[10px] font-semibold uppercase tracking-wide text-accent px-2 py-0.5 rounded-full bg-accent/10">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </PitchCard>
              ))}
            </div>
          </div>

          <div>
            <SectionHeader
              eyebrow={alerts.eyebrow}
              title={alerts.title}
              para={alerts.para}
            />
            <div className="flex flex-wrap gap-2 mb-6 mt-8">
              {alerts.channels.map((ch) => (
                <span key={ch} className="inline-flex items-center rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-text-primary">
                  {ch}
                </span>
              ))}
            </div>
            <div className="space-y-3">
              {alerts.examples.map((ex) => (
                <div key={ex.type} className="rounded-2xl border border-black/[0.07] bg-white p-4 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4e0] px-2.5 py-1 text-[11px] font-semibold text-[#b45309]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#b45309]" aria-hidden />
                      {ex.type}
                    </span>
                    <span className="text-[11px] font-medium text-text-muted">{ex.channel}</span>
                  </div>
                  <pre className="m-0 text-[12px] leading-relaxed whitespace-pre-wrap font-sans text-[#334155] bg-[#f6f7fb] rounded-xl p-3.5 border border-black/[0.05]">
                    {ex.message}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
