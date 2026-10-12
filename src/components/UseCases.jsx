import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import { Avatar } from './Actors'
import CaseCover from './CaseCover'

export default function UseCases() {
  const { t } = useLang()
  const stories = t.useCases.stories || []

  return (
    <section id="casos" className="relative overflow-hidden bg-white py-20 md:py-28 border-b border-black/[0.05]">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <SectionHeader eyebrow={t.useCases.eyebrow} title={t.useCases.h2} para={t.useCases.para} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {stories.map((s, i) => {
            const cast = (s.actors || [])
              .map((id) => t.actors.list.find((a) => a.id === id))
              .filter(Boolean)
            return (
              <a
                key={s.id}
                href={`/casos/${s.id}`}
                className="case-editorial-card group no-underline flex flex-col rounded-2xl border border-black/[0.07] bg-[#f7f8f5] p-7 hover:bg-white hover:border-[#0a7350]/30 hover:-translate-y-0.5 transition-all"
              >
                <CaseCover kind={s.id} />
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6f7680]">{s.sector}</span>
                  <span className="text-[11px] font-semibold tabular-nums text-[#0a7350]">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="text-[1.35rem] font-semibold tracking-[-0.025em] leading-snug text-[#10131a] m-0 mb-2">
                  {s.headline}
                </h3>
                {s.metric && <p className="text-sm font-semibold text-[#0a7350] m-0 mb-4">{s.metric}</p>}
                {s.result && <p className="text-[0.95rem] leading-relaxed text-[#5b6577] m-0 mb-7">{s.result}</p>}
                <div className="mt-auto flex items-center justify-between gap-3">
                  <div className="flex -space-x-2">
                    {cast.map((a) => (
                      <span key={a.id} className="rounded-full ring-2 ring-white">
                        <Avatar actor={a} size="sm" />
                      </span>
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-[#0a7350]">{t.useCases.viewCase} →</span>
                </div>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
