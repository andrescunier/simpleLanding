import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import PitchBackdrop from './PitchBackdrop'

const PYRAMID_WIDTHS = ['44%', '58%', '72%', '86%', '100%']

export default function Thesis() {
  const { t } = useLang()
  const a = t.augmented
  const layers = [...a.layers].reverse()

  return (
    <section id="objetivo">
      <div className="relative overflow-hidden bg-[#f6f7fb] py-20 md:py-28 border-b border-black/[0.05]">
        <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
          <SectionHeader eyebrow={a.eyebrow} title={a.h2} para={a.para} className="mb-12 max-w-[760px]" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-16">
            <div className="rounded-2xl border border-[#0f6cbd]/20 bg-white p-7 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0f6cbd] mb-3 m-0">{a.taylorTag}</p>
              <h3 className="text-xl font-semibold text-[#0f172a] mb-3 m-0 tracking-tight">{a.taylorTitle}</h3>
              <p className="text-[0.95rem] leading-relaxed text-[#5b6577] m-0 mb-5">{a.taylorBody}</p>
              <ul className="m-0 p-0 list-none space-y-2.5">
                {a.taylorItems.map((item) => (
                  <li key={item} className="text-[0.92rem] leading-relaxed text-[#334155] pl-3.5 border-l-2 border-[#0f6cbd]/40">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-white p-7 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#b45309] mb-3 m-0">{a.maslowTag}</p>
              <h3 className="text-xl font-semibold text-[#0f172a] mb-3 m-0 tracking-tight">{a.maslowTitle}</h3>
              <p className="text-[0.95rem] leading-relaxed text-[#5b6577] m-0 mb-5">{a.maslowBody}</p>
              <ul className="m-0 p-0 list-none space-y-2.5">
                {a.maslowItems.map((item) => (
                  <li key={item} className="text-[0.92rem] leading-relaxed text-[#334155] pl-3.5 border-l-2 border-amber-400/60">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-10 lg:gap-16 items-center mb-16">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#94a3b8] mb-4 m-0">{a.maslowTag}</p>
              <h3 className="text-[clamp(1.5rem,2.8vw,2.1rem)] font-semibold tracking-[-0.03em] text-[#0f172a] m-0 mb-4 leading-[1.15]">
                {a.layersTitle}
              </h3>
              <p className="text-[1rem] leading-relaxed text-[#5b6577] m-0">{a.layersSub}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155]">
                  <span className="h-2 w-2 rounded-full bg-[#0f6cbd]" aria-hidden />
                  {a.beforeTitle}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155]">
                  <span className="h-2 w-2 rounded-full bg-[#b45309]" aria-hidden />
                  {a.afterTitle}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-center gap-2">
              {layers.map((layer, i) => {
                const top = i === 0
                return (
                  <div
                    key={layer.name}
                    className={`w-full rounded-xl border px-5 py-3.5 text-center transition-all ${
                      top
                        ? 'border-amber-300 bg-[#fff4e0] shadow-[0_10px_28px_rgba(180,83,9,0.12)]'
                        : 'border-[#0f6cbd]/15 bg-white shadow-[0_4px_16px_rgba(15,23,42,0.04)]'
                    }`}
                    style={{ maxWidth: PYRAMID_WIDTHS[i] || '100%' }}
                  >
                    <p className={`text-sm font-semibold m-0 ${top ? 'text-[#b45309]' : 'text-[#0f6cbd]'}`}>{layer.name}</p>
                    <p className="text-xs text-[#5b6577] m-0 mt-0.5 leading-snug">{layer.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#0f6cbd]/20 bg-[#eef4ff] p-7">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0f6cbd] mb-4 m-0">{a.beforeTitle}</h3>
              <ul className="space-y-2.5 m-0 p-0 list-none">
                {a.before.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[0.93rem] leading-relaxed text-[#334155]">
                    <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#0f6cbd]" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-[#fff8ea] p-7">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b45309] mb-4 m-0">{a.afterTitle}</h3>
              <ul className="space-y-2.5 m-0 p-0 list-none">
                {a.after.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[0.93rem] leading-relaxed text-[#334155]">
                    <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#b45309]" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden bg-[#0f172a] py-20 md:py-24">
        <PitchBackdrop />
        <div className="relative z-[1] max-w-[760px] mx-auto px-4 sm:px-6 text-center">
          <p className="text-[clamp(1.6rem,3.2vw,2.4rem)] font-semibold tracking-[-0.035em] leading-[1.15] text-white m-0">
            {a.synthesis}
          </p>
          <p className="mt-6 text-base leading-[1.7] text-white/60 m-0 max-w-[60ch] mx-auto">
            <span className="text-blue-300 font-medium">{a.dataFirstTitle}</span>{' '}
            {a.dataFirstBody}
          </p>
        </div>
      </div>
    </section>
  )
}
