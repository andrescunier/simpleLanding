import { useLang } from '../i18n'
import { Avatar } from './Actors'
import Button from './ui/Button'
import Reveal from './ui/Reveal'

const LANE_PILL = {
  ops: 'bg-[var(--voltage)]',
  sales: 'bg-[#ffb454]',
  content: 'bg-[#ff7a9a]',
  eng: 'bg-[#7dd3fc]',
  compliance: 'bg-[#c4b5fd]',
}

function ChatExample({ actor, labels }) {
  const msgs = actor.messages || []
  if (!msgs.length) return null
  const name = actor.name.split(' · ')[0]
  return (
    <div className="rounded-[1.4rem] border border-black/[0.07] bg-white shadow-[0_24px_60px_-20px_rgba(15,23,42,0.25)] overflow-hidden">
      <div className="flex items-center gap-3 border-b border-black/[0.06] px-4 py-3">
        <Avatar actor={actor} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="m-0 text-sm font-semibold text-[#10131a] truncate">{name}</p>
          <p className="m-0 text-[11px] text-[#5b6370] truncate">{actor.contextBadge || actor.badge}</p>
        </div>
        <span className="rounded-full bg-[#eceee9] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#5b6370]">
          {labels.conversationLabel}
        </span>
      </div>
      <div className="flex flex-col gap-2.5 bg-[#f7f8f5] px-4 py-5">
        {actor.context && (
          <p className="m-0 mb-1 text-center text-[11px] text-[#6f7680]">{actor.context}</p>
        )}
        {msgs.map((m, i) => {
          if (m.from === 'system') {
            return (
              <p key={i} className="m-0 self-center rounded-full border border-black/[0.06] bg-white px-3 py-1 text-[11px] text-[#5b6370] text-center max-w-[92%]">
                {m.text}
              </p>
            )
          }
          const user = m.from === 'user'
          return (
            <div
              key={i}
              className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                user
                  ? 'self-end rounded-br-md bg-[#0a7350] text-white'
                  : 'self-start rounded-bl-md border border-black/[0.06] bg-white text-[#10131a] shadow-[0_2px_10px_rgba(15,23,42,0.04)]'
              }`}
            >
              {m.text}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function ActorPage({ actor }) {
  const { t, lang } = useLang()
  const labels = t.actors.page
  const page = actor.page
  const others = t.actors.list.filter((a) => a.id !== actor.id).sort((a,b) => Number(b.lane === actor.lane) - Number(a.lane === actor.lane)).slice(0, 3)
  const pill = LANE_PILL[actor.lane] || LANE_PILL.ops

  return (
    <div className="actor-detail-v3 bg-white">
      <section className="relative overflow-hidden bg-[var(--ink)] text-white pt-10 pb-16 md:pt-14 md:pb-24">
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
          className="pointer-events-none absolute -right-16 top-20 hidden h-48 w-48 rounded-full border border-[var(--voltage)]/20 lg:block"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-[12%] bottom-16 hidden h-24 w-24 rotate-6 rounded-[1rem] border border-white/10 lg:block"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-[48%] top-24 hidden h-0 w-0 border-x-[28px] border-b-[48px] border-x-transparent border-b-white/[0.06] lg:block"
          aria-hidden="true"
        />
        <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6">
          <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-8 text-sm text-white/50" aria-label="Breadcrumb">
            <a href="/" className="hover:text-white no-underline">{labels.breadcrumbHome}</a>
            <span aria-hidden="true">/</span>
            <a href="/staff" className="hover:text-white no-underline">{labels.breadcrumbActors}</a>
            <span aria-hidden="true">/</span>
            <span className="text-white">{page.hi}</span>
          </nav>

          <aside className="mb-8 rounded-2xl border border-white/15 bg-white/[0.06] p-4 sm:p-5" aria-labelledby="actor-scope-title">
            <h2 id="actor-scope-title" className="m-0 mb-2 text-sm font-semibold text-white">{labels.scopeTitle}</h2>
            <p className="m-0 text-sm leading-relaxed text-white/80">{labels.scopeNote}</p>
            <a href="/#modulos" className="mt-3 inline-flex text-sm font-semibold text-[var(--voltage)] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
              {labels.scopeLink} →
            </a>
          </aside>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-12 lg:gap-16 items-center">
            <Reveal stagger={80} fade={false} className="flex flex-col sm:flex-row gap-7 sm:gap-8 items-start">
              <div className="shrink-0">
                <Avatar actor={actor} size="xl" ring ringOffset="dark" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-2 mb-4 rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-white">
                  <span className={`inline-block h-1.5 w-1.5 rounded-full ${pill}`} aria-hidden="true" />
                  {actor.badge || page.subtitle}
                </span>
                <h1
                  className="text-[clamp(2.4rem,5vw,3.8rem)] font-extrabold tracking-[-0.04em] leading-[1] mb-2 m-0"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {page.hi}
                </h1>
                <p className="text-base font-semibold text-[var(--voltage)] mb-4 m-0">{actor.role}</p>
                <p className="text-lg text-white/70 leading-[1.55] mb-5 m-0 max-w-[46ch]">{page.heroText}</p>
                <div className="flex flex-wrap gap-1.5 mb-7">
                  {actor.personality.map((trait) => (
                    <span key={trait} className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs font-semibold text-white/85">
                      {trait}
                    </span>
                  ))}
                </div>
                <Button href="/contacto" variant="pill" className="w-full sm:w-auto !h-12 !px-7">{labels.cta}</Button>
                <p className="text-sm text-white/50 m-0 mt-3">{labels.platformNote}</p>
              </div>
            </Reveal>

            <Reveal delay={150} fade={false} className="w-full max-w-[420px] mx-auto lg:ml-auto">
              <ChatExample actor={actor} labels={t.actors} />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 border-b border-black/[0.05]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <div className="max-w-[720px] mb-10">
            <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#10131a] m-0 mb-3">{labels.howTitle}</h2>
            <p className="text-[1.02rem] text-[#5b6577] leading-relaxed m-0">{labels.mixedFlows}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {page.how.map((item, i) => (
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
          <div className={`grid grid-cols-1 ${page.team?.length ? 'lg:grid-cols-2' : ''} gap-6`}>
            <div className="rounded-2xl border border-black/[0.07] bg-white p-7 sm:p-8 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6f7680] m-0 mb-3">{labels.aboutTitle}</p>
              <p className="text-[1.05rem] text-[#10131a] leading-relaxed m-0 mb-5">{page.about}</p>
              <div className="flex flex-wrap gap-1.5">
                {actor.personality.map((trait) => (
                  <span key={trait} className="rounded-full bg-[#e8f7f0] px-3 py-1 text-xs font-semibold text-[#0a7350]">
                    {trait}
                  </span>
                ))}
              </div>
            </div>

            {page.team?.length ? (
              <div className="rounded-2xl border border-black/[0.07] bg-white p-7 sm:p-8 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6f7680] m-0 mb-4">{page.teamTitle || labels.teamTitle}</p>
                <ul className="m-0 p-0 list-none divide-y divide-black/[0.06]">
                  {page.team.map((member) => (
                    <li key={member.name} className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-4 py-3 first:pt-0 last:pb-0">
                      <span className="text-sm font-semibold text-[#10131a] shrink-0 sm:min-w-[9rem]">{member.name}</span>
                      <span className="text-sm text-[#5b6577]">{member.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="bg-[#10131a] py-20 md:py-24 text-white text-center">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <p className="text-[clamp(1.6rem,3.2vw,2.4rem)] font-bold tracking-[-0.035em] m-0 mb-8 max-w-[26ch] mx-auto leading-[1.1]" style={{ fontFamily: 'var(--font-display)' }}>{labels.closingNote}</p>
          <Button href="/contacto" variant="pill" className="mx-auto !h-12 !px-8">{labels.cta}</Button>
        </div>
      </section>

      <section className="py-20 md:py-24 border-b border-black/[0.05]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#10131a] m-0 mb-8">{labels.othersTitle}</h2>
          <a href="/staff" className="text-link-v2 mb-6">{lang === 'es' ? 'Explorar todo el staff' : 'Explore the full staff'} →</a>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {others.map((a) => (
              <a
                key={a.id}
                href={`/actor/${a.id}`}
                className="group no-underline flex items-center gap-3.5 rounded-2xl border border-black/[0.07] bg-[#f7f8f5] p-3.5 hover:bg-white hover:border-[#0a7350]/30 hover:shadow-[0_10px_28px_rgba(30,201,138,0.10)] transition-all"
              >
                <Avatar actor={a} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#10131a] truncate">{a.name.split(' · ')[0]}</span>
                  <span className="block text-xs text-[#5b6370] truncate mt-0.5">{a.tagline}</span>
                </span>
                <span className="text-[#6f7680] group-hover:text-[#0a7350] transition-colors" aria-hidden>→</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
