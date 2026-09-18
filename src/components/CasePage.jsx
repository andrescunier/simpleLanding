import { useLang } from '../i18n'
import Button from './ui/Button'
import DarwinStaffCard from './DarwinStaffCard'

function splitResult(result) {
  if (!result) return null
  const m = result.match(/^(?:Antes|Before):\s*([\s\S]*?)\s*(?:Después|After):\s*([\s\S]*)$/)
  if (!m) return null
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
  return { before: cap(m[1].trim()), after: cap(m[2].trim()) }
}

function Check() {
  return (
    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#eef4ff] text-[#0f6cbd]" aria-hidden>
      <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
        <path d="M3 7.5l2.5 2.5L11 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

export default function CasePage({ story }) {
  const { t, lang } = useLang()
  const isEs = lang === 'es'
  const labels = t.useCases.page
  const actors = story.actors.map((id) => t.actors.list.find((a) => a.id === id)).filter(Boolean)
  const others = (t.useCases.stories || []).filter((s) => s.id !== story.id)
  const ba = splitResult(story.result)

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-[#fafbfd] pt-24 pb-14 md:pt-32 md:pb-20 border-b border-black/[0.05]">
        <div
          className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(15,108,189,0.10),transparent_65%)]"
          aria-hidden
        />
        <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6">
          <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-8 text-sm text-[#94a3b8]" aria-label="Breadcrumb">
            <a href="/" className="hover:text-[#0f172a] no-underline">{labels.breadcrumbHome}</a>
            <span aria-hidden="true">/</span>
            <a href="/casos" className="hover:text-[#0f172a] no-underline">{labels.breadcrumbCases}</a>
            <span aria-hidden="true">/</span>
            <span className="text-[#0f172a]">{story.sector}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-10 lg:gap-16 items-start">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#94a3b8] m-0 mb-4">{story.sector}</p>
              <h1 className="text-[clamp(2.1rem,4.6vw,3.4rem)] font-semibold tracking-[-0.045em] text-[#0f172a] mb-5 m-0 leading-[1.05]">
                {story.headline}
              </h1>
              {story.metric && (
                <span className="inline-flex items-center gap-2 rounded-full border border-[#0f6cbd]/20 bg-[#eef4ff] px-3.5 py-1.5 text-xs font-semibold text-[#0f6cbd] mb-6">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0f6cbd]" aria-hidden />
                  {story.metric}
                </span>
              )}
              <p className="text-lg sm:text-xl text-[#475569] leading-[1.6] mb-8 max-w-[52ch] m-0">{story.summary}</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button href="/contacto" variant="pill" className="w-full sm:w-auto !h-12 !px-7">{labels.cta}</Button>
                <Button href="/staff" variant="secondary" className="w-full sm:w-auto !h-12 !px-6">
                  {isEs ? 'Ver el staff' : 'See the staff'}
                </Button>
              </div>
            </div>

            {ba ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:self-center">
                <div className="rounded-2xl border border-black/[0.07] bg-white p-6 sm:p-7 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#94a3b8] m-0 mb-3">{isEs ? 'Antes' : 'Before'}</p>
                  <p className="m-0 text-[1rem] leading-relaxed text-[#5b6577]">{ba.before}</p>
                </div>
                <div className="rounded-2xl border border-[#0f6cbd]/20 bg-[#eef4ff] p-6 sm:p-7 shadow-[0_12px_32px_rgba(15,108,189,0.10)]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0f6cbd] m-0 mb-3">{isEs ? 'Después' : 'After'}</p>
                  <p className="m-0 text-[1rem] leading-relaxed text-[#0f172a] font-medium">{ba.after}</p>
                </div>
              </div>
            ) : story.result ? (
              <div className="rounded-2xl border border-[#0f6cbd]/20 bg-[#eef4ff] p-6">
                <p className="m-0 text-[0.95rem] leading-relaxed text-[#0f172a] font-medium">{story.result}</p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 border-b border-black/[0.05]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#0f172a] m-0 mb-10">{labels.howTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {story.how.map((item, i) => (
              <div key={i} className="rounded-2xl border border-black/[0.07] bg-[#fafbfd] p-6">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0f6cbd] text-white text-[11px] font-semibold tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-5 mb-1.5 text-[1.02rem] font-semibold text-[#0f172a] m-0 tracking-[-0.01em]">{item.title}</h3>
                <p className="text-[0.92rem] text-[#5b6577] leading-relaxed m-0">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 bg-[#f6f7fb] border-b border-black/[0.05]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-12 lg:gap-16">
            <div>
              <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#0f172a] m-0 mb-8">{labels.actorsTitle}</h2>
              <div className="grid grid-cols-2 gap-4 max-w-[440px]">
                {actors.map((a) => (
                  <DarwinStaffCard key={a.id} actor={a} cta={`${t.actors.compactCta} →`} />
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#0f172a] m-0 mb-8">{labels.outcomesTitle}</h2>
              <ul className="m-0 p-0 list-none space-y-3">
                {story.outcomes.map((o, i) => (
                  <li key={i} className="flex items-start gap-3.5 rounded-2xl border border-black/[0.07] bg-white p-5 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
                    <Check />
                    <p className="m-0 text-[1rem] leading-relaxed text-[#0f172a] font-medium">{o}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#0f172a] py-20 md:py-24 text-white text-center">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <p className="text-[clamp(1.6rem,3.2vw,2.4rem)] font-semibold tracking-[-0.03em] m-0 mb-8 max-w-[24ch] mx-auto leading-[1.15]">{labels.closingNote}</p>
          <Button href="/contacto" variant="pill" className="mx-auto !h-12 !px-8">{labels.cta}</Button>
        </div>
      </section>

      {others.length > 0 && (
        <section className="py-20 md:py-24 border-b border-black/[0.05]">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
            <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#0f172a] m-0 mb-8">{labels.otherCases}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {others.map((s) => (
                <a
                  key={s.id}
                  href={`/casos/${s.id}`}
                  className="group no-underline flex flex-col rounded-2xl border border-black/[0.07] bg-[#fafbfd] p-6 hover:bg-white hover:border-[#0f6cbd]/30 hover:shadow-[0_12px_32px_rgba(15,108,189,0.10)] hover:-translate-y-0.5 transition-all"
                >
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#94a3b8] mb-3">{s.sector}</span>
                  <span className="block text-[1.05rem] font-semibold text-[#0f172a] leading-snug tracking-[-0.01em]">{s.headline}</span>
                  <span className="mt-5 text-sm font-semibold text-[#0f6cbd]">{t.useCases.viewCase} →</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
