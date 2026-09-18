import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'

function Arrow() {
  return (
    <span
      className="hidden lg:flex absolute top-1/2 -right-[22px] z-[2] h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#94a3b8] shadow-[0_2px_8px_rgba(15,23,42,0.06)]"
      aria-hidden
    >
      <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
        <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

export default function Solution() {
  const { t } = useLang()
  const steps = t.solution.steps || t.solution.connectionNodes

  return (
    <section id="circuito" className="relative overflow-hidden bg-[#f6f7fb] py-20 md:py-28 border-b border-black/[0.05]">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <SectionHeader
          center
          eyebrow={t.solution.eyebrow}
          title={t.solution.h2Before}
          titleHighlight={t.solution.h2Highlight}
          titleAfter={t.solution.h2After}
          para={t.solution.para}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-[18px]">
          {steps.map((n, i) => {
            const last = i === steps.length - 1
            const brain = n.title === 'Brainiac' || n.id === 'brainiac'
            return (
              <div
                key={n.title || n.id}
                className={`relative rounded-2xl border p-6 ${
                  last
                    ? 'border-amber-200 bg-[#fff8ea]'
                    : brain
                      ? 'border-[#0f6cbd]/25 bg-[#eef4ff]'
                      : 'border-black/[0.07] bg-white shadow-[0_4px_24px_rgba(15,23,42,0.04)]'
                }`}
              >
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${
                    last ? 'bg-[#b45309] text-white' : 'bg-[#0f6cbd] text-white'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-5 mb-1.5 text-[1.05rem] font-semibold text-[#0f172a] m-0 tracking-[-0.01em]">{n.title || n.label}</h3>
                {n.body && <p className="m-0 text-[0.92rem] leading-relaxed text-[#5b6577]">{n.body}</p>}
                {!last && <Arrow />}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
