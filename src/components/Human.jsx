import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import PitchCard from './ui/PitchCard'

export default function Human() {
  const { t } = useLang()
  const h = t.human

  return (
    <section id="humano" className="relative overflow-hidden bg-[#f6f7fb] py-20 md:py-28 border-b border-black/[0.05]">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <SectionHeader eyebrow={h.eyebrow} title={h.h2} para={h.para} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-14">
          {h.principles.map((p, i) => (
            <PitchCard key={p.title} className="p-6 flex gap-4">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fff4e0] text-[#b45309] text-[11px] font-semibold tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="text-[1.05rem] font-semibold text-[#0f172a] mb-1.5 m-0 tracking-[-0.01em]">{p.title}</h3>
                <p className="text-[0.93rem] leading-relaxed text-[#5b6577] m-0">{p.body}</p>
              </div>
            </PitchCard>
          ))}
        </div>

        <p className="text-[clamp(1.4rem,2.6vw,1.9rem)] leading-[1.25] font-semibold tracking-[-0.03em] text-[#0f172a] mb-8 max-w-[760px] m-0">
          {h.ruleBefore}
          <span className="text-[#0f6cbd]">{h.ruleHighlight}</span>
          {h.ruleAfter}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="rounded-2xl border border-[#0f6cbd]/20 bg-[#eef4ff] p-6 sm:p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0f6cbd] mb-2 m-0">{h.ai.tag}</p>
            <h3 className="text-lg font-semibold text-[#0f172a] mb-4 m-0 tracking-tight">{h.ai.title}</h3>
            <ul className="m-0 p-0 list-none space-y-2.5">
              {h.ai.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[0.93rem] leading-relaxed text-[#334155]">
                  <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#0f6cbd]" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-[#fff8ea] p-6 sm:p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b45309] mb-2 m-0">{h.automation.tag}</p>
            <h3 className="text-lg font-semibold text-[#0f172a] mb-4 m-0 tracking-tight">{h.automation.title}</h3>
            <ul className="m-0 p-0 list-none space-y-2.5">
              {h.automation.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[0.93rem] leading-relaxed text-[#334155]">
                  <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#b45309]" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="max-w-[720px] text-sm leading-relaxed text-[#94a3b8] m-0">{h.honesty}</p>
      </div>
    </section>
  )
}
