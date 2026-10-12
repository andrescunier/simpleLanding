import { useLang } from '../i18n'
import Button from './ui/Button'
import Reveal from './ui/Reveal'
import StaffCard from './StaffCard'
import OperationVisual from './OperationVisual'

function splitResult(result) {
  if (!result) return null
  const m = result.match(/^(?:Antes|Before):\s*([\s\S]*?)\s*(?:Después|After):\s*([\s\S]*)$/)
  if (!m) return null
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
  return { before: cap(m[1].trim()), after: cap(m[2].trim()) }
}

function Check() {
  return (
    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e8f7f0] text-[#0a7350]" aria-hidden>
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
    <div className="case-detail-v3 bg-white">
      <section className="relative overflow-hidden bg-[var(--ink)] text-white pt-10 pb-14 md:pt-14 md:pb-20">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.5]"
          aria-hidden="true"
          style={{
            backgroundImage:
              'linear-gradient(rgba(244,245,240,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(244,245,240,0.05) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse 80% 80% at 30% 20%, black, transparent)',
          }}
        />
        <div
          className="pointer-events-none absolute -right-20 -top-28 h-[360px] w-[360px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(30,201,138,0.18), transparent 65%)' }}
          aria-hidden="true"
        />
        <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6">
          <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-8 text-sm text-white/50" aria-label="Breadcrumb">
            <a href="/" className="hover:text-white no-underline">{labels.breadcrumbHome}</a>
            <span aria-hidden="true">/</span>
            <a href="/casos" className="hover:text-white no-underline">{labels.breadcrumbCases}</a>
            <span aria-hidden="true">/</span>
            <span className="text-white">{story.sector}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-10 lg:gap-16 items-start">
            <Reveal stagger={80} fade={false} className="min-w-0">
              <p className="m-0 mb-4 inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
                <span className="inline-block h-2 w-2 rounded-full bg-[var(--voltage)]" aria-hidden="true" />
                {story.sector}
              </p>
              <h1
                className="text-[clamp(2.2rem,4.8vw,3.6rem)] font-extrabold tracking-[-0.04em] mb-5 m-0 leading-[1.02]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {story.headline}
              </h1>
              {story.metric && (
                <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-white mb-6">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--voltage)]" aria-hidden />
                  {story.metric}
                </span>
              )}
              <p className="text-lg sm:text-xl text-white/70 leading-[1.55] mb-8 max-w-[52ch] m-0">{story.summary}</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button href="/contacto" variant="pill" className="w-full sm:w-auto !h-12 !px-7">{labels.cta}</Button>
                <Button href="/staff" variant="outline" className="w-full sm:w-auto !h-12 !px-6">
                  {isEs ? 'Ver el staff' : 'See the staff'}
                </Button>
              </div>
            </Reveal>

            <div className="case-hero-evidence"><OperationVisual kind={story.id} />
            {ba ? (
              <Reveal delay={150} fade={false} className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:self-center">
                <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 sm:p-7">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50 m-0 mb-3">{isEs ? 'Antes' : 'Before'}</p>
                  <p className="m-0 text-[1rem] leading-relaxed text-white/70">{ba.before}</p>
                </div>
                <div className="rounded-2xl border border-[var(--voltage)]/40 bg-[var(--voltage)]/[0.12] p-6 sm:p-7">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--voltage)] m-0 mb-3">{isEs ? 'Después' : 'After'}</p>
                  <p className="m-0 text-[1rem] leading-relaxed text-white font-medium">{ba.after}</p>
                </div>
              </Reveal>
            ) : story.result ? (
              <div className="rounded-2xl border border-[var(--voltage)]/40 bg-[var(--voltage)]/[0.12] p-6">
                <p className="m-0 text-[0.95rem] leading-relaxed text-white font-medium">{story.result}</p>
              </div>
            ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 border-b border-black/[0.05]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#10131a] m-0 mb-10">{labels.howTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {story.how.map((item, i) => (
              <div key={i} className="rounded-2xl border border-black/[0.07] bg-[#f7f8f5] p-6">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0a7350] text-white text-[11px] font-semibold tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-5 mb-1.5 text-[1.02rem] font-semibold text-[#10131a] m-0 tracking-[-0.01em]">{item.title}</h3>
                <p className="text-[0.92rem] text-[#5b6577] leading-relaxed m-0">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 bg-[#f2f3f0] border-b border-black/[0.05]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-12 lg:gap-16">
            <div>
              <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#10131a] m-0 mb-8">{labels.actorsTitle}</h2>
              <div className="grid grid-cols-2 gap-4 max-w-[440px]">
                {actors.map((a) => (
                  <StaffCard key={a.id} actor={a} cta={t.actors.compactCta} />
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#10131a] m-0 mb-8">{labels.outcomesTitle}</h2>
              <ul className="m-0 p-0 list-none space-y-3">
                {story.outcomes.map((o, i) => (
                  <li key={i} className="flex items-start gap-3.5 rounded-2xl border border-black/[0.07] bg-white p-5 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
                    <Check />
                    <p className="m-0 text-[1rem] leading-relaxed text-[#10131a] font-medium">{o}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#10131a] py-20 md:py-24 text-white text-center">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <p className="text-[clamp(1.6rem,3.2vw,2.4rem)] font-bold tracking-[-0.035em] m-0 mb-8 max-w-[24ch] mx-auto leading-[1.1]" style={{ fontFamily: 'var(--font-display)' }}>{labels.closingNote}</p>
          <Button href="/contacto" variant="pill" className="mx-auto !h-12 !px-8">{labels.cta}</Button>
        </div>
      </section>

      {others.length > 0 && (
        <section className="py-20 md:py-24 border-b border-black/[0.05]">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
            <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#10131a] m-0 mb-8">{labels.otherCases}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {others.map((s) => (
                <a
                  key={s.id}
                  href={`/casos/${s.id}`}
                  className="group no-underline flex flex-col rounded-2xl border border-black/[0.07] bg-[#f7f8f5] p-6 hover:bg-white hover:border-[#0a7350]/30 hover:shadow-[0_12px_32px_rgba(30,201,138,0.10)] hover:-translate-y-0.5 transition-all"
                >
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6f7680] mb-3">{s.sector}</span>
                  <span className="block text-[1.05rem] font-semibold text-[#10131a] leading-snug tracking-[-0.01em]">{s.headline}</span>
                  <span className="mt-5 text-sm font-semibold text-[#0a7350]">{t.useCases.viewCase} →</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
