import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import PitchBackdrop from './PitchBackdrop'

export default function Brainiac() {
  const { t } = useLang()
  const b = t.brainiac

  return (
    <section id="brainiac" className="relative overflow-hidden bg-[#10131a] py-20 md:py-28">
      <PitchBackdrop />
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 lg:gap-16 items-start">
          <div className="lg:sticky lg:top-28">
            <SectionHeader dark eyebrow={b.eyebrow} title={b.h2} para={b.para} className="mb-6" />
            <p className="max-w-[560px] text-[0.95rem] leading-relaxed text-white/70 m-0 mb-8 border-l-2 border-[#1ec98a]/60 pl-4">
              {b.policy}
            </p>
            <p className="text-sm leading-relaxed text-white/60 m-0">
              <span className="text-[#1ec98a] font-medium">{b.liveTitle}</span>
              {b.liveText}{' '}
              <a href="/contacto" className="text-[#1ec98a] hover:text-[#d9f5ea] font-medium">
                {b.link} →
              </a>
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60 m-0 mb-3">{b.factsLabel}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {b.facts.map((col, i) => (
                <div
                  key={col.tag}
                  className={`rounded-2xl border p-6 ${
                    i === 0 ? 'border-[#1ec98a]/25 bg-[#0f9f6c]/[0.09]' : 'border-amber-400/25 bg-amber-500/[0.09]'
                  }`}
                >
                  <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] m-0 mb-2 ${i === 0 ? 'text-[#1ec98a]' : 'text-amber-300'}`}>
                    {col.tag}
                  </p>
                  <h3 className="text-lg font-semibold text-white m-0 mb-4 tracking-tight">{col.title}</h3>
                  <ul className="m-0 p-0 list-none grid gap-2">
                    {col.items.map((item) => (
                      <li key={item} className="text-sm leading-relaxed text-white/60 pl-3 border-l border-white/15">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {b.loop.map((item) => (
                <div key={item.tag} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                  <p className="text-[11px] font-semibold tabular-nums text-[#1ec98a] mb-2 m-0">{item.tag}</p>
                  <h3 className="text-base font-semibold text-white mb-1.5 m-0">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-white/55 m-0">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
