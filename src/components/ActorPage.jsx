import { useLang } from '../i18n'
import { Avatar } from './Actors'
import Button from './ui/Button'

const LANE_PILL = {
  ops: 'bg-blue-50 text-blue-700 border-blue-100',
  sales: 'bg-cyan-50 text-cyan-800 border-cyan-100',
  content: 'bg-amber-50 text-amber-800 border-amber-100',
  eng: 'bg-slate-100 text-slate-700 border-slate-200',
  compliance: 'bg-sky-50 text-sky-800 border-sky-100',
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
          <p className="m-0 text-sm font-semibold text-[#0f172a] truncate">{name}</p>
          <p className="m-0 text-[11px] text-[#64748b] truncate">{actor.contextBadge || actor.badge}</p>
        </div>
        <span className="rounded-full bg-[#f1f5f9] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
          {labels.conversationLabel}
        </span>
      </div>
      <div className="flex flex-col gap-2.5 bg-[#fafbfd] px-4 py-5">
        {actor.context && (
          <p className="m-0 mb-1 text-center text-[11px] text-[#94a3b8]">{actor.context}</p>
        )}
        {msgs.map((m, i) => {
          if (m.from === 'system') {
            return (
              <p key={i} className="m-0 self-center rounded-full border border-black/[0.06] bg-white px-3 py-1 text-[11px] text-[#64748b] text-center max-w-[92%]">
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
                  ? 'self-end rounded-br-md bg-[#0f6cbd] text-white'
                  : 'self-start rounded-bl-md border border-black/[0.06] bg-white text-[#0f172a] shadow-[0_2px_10px_rgba(15,23,42,0.04)]'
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
  const { t } = useLang()
  const labels = t.actors.page
  const page = actor.page
  const others = t.actors.list.filter((a) => a.id !== actor.id)
  const pill = LANE_PILL[actor.lane] || LANE_PILL.ops

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-[#fafbfd] pt-24 pb-16 md:pt-32 md:pb-24 border-b border-black/[0.05]">
        <div
          className="pointer-events-none absolute -top-40 right-[-10%] h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(15,108,189,0.10),transparent_65%)]"
          aria-hidden
        />
        <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6">
          <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-8 text-sm text-[#94a3b8]" aria-label="Breadcrumb">
            <a href="/" className="hover:text-[#0f172a] no-underline">{labels.breadcrumbHome}</a>
            <span aria-hidden="true">/</span>
            <a href="/staff" className="hover:text-[#0f172a] no-underline">{labels.breadcrumbActors}</a>
            <span aria-hidden="true">/</span>
            <span className="text-[#0f172a]">{page.hi}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-12 lg:gap-16 items-center">
            <div className="flex flex-col sm:flex-row gap-7 sm:gap-8 items-start">
              <div className="shrink-0">
                <Avatar actor={actor} size="xl" ring ringOffset="light" />
              </div>
              <div className="min-w-0 flex-1">
                <span className={`inline-block mb-4 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${pill}`}>
                  {actor.badge || page.subtitle}
                </span>
                <h1 className="text-[clamp(2.2rem,4.6vw,3.4rem)] font-semibold tracking-[-0.045em] leading-[1.02] text-[#0f172a] mb-2 m-0">
                  {page.hi}
                </h1>
                <p className="text-base font-medium text-[#0f6cbd] mb-4 m-0">{actor.role}</p>
                <p className="text-lg text-[#475569] leading-[1.6] mb-5 m-0 max-w-[46ch]">{page.heroText}</p>
                <div className="flex flex-wrap gap-1.5 mb-7">
                  {actor.personality.map((trait) => (
                    <span key={trait} className="rounded-full border border-black/[0.08] bg-white px-3 py-1 text-xs font-semibold text-[#334155]">
                      {trait}
                    </span>
                  ))}
                </div>
                <Button href="/contacto" variant="pill" className="w-full sm:w-auto !h-12 !px-7">{labels.cta}</Button>
                <p className="text-sm text-[#94a3b8] m-0 mt-3">{labels.platformNote}</p>
              </div>
            </div>

            <div className="w-full max-w-[420px] mx-auto lg:ml-auto">
              <ChatExample actor={actor} labels={t.actors} />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 border-b border-black/[0.05]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <div className="max-w-[720px] mb-10">
            <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#0f172a] m-0 mb-3">{labels.howTitle}</h2>
            <p className="text-[1.02rem] text-[#5b6577] leading-relaxed m-0">{labels.mixedFlows}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {page.how.map((item, i) => (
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
          <div className={`grid grid-cols-1 ${page.team?.length ? 'lg:grid-cols-2' : ''} gap-6`}>
            <div className="rounded-2xl border border-black/[0.07] bg-white p-7 sm:p-8 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#94a3b8] m-0 mb-3">{labels.aboutTitle}</p>
              <p className="text-[1.05rem] text-[#0f172a] leading-relaxed m-0 mb-5">{page.about}</p>
              <div className="flex flex-wrap gap-1.5">
                {actor.personality.map((trait) => (
                  <span key={trait} className="rounded-full bg-[#eef4ff] px-3 py-1 text-xs font-semibold text-[#0f6cbd]">
                    {trait}
                  </span>
                ))}
              </div>
            </div>

            {page.team?.length ? (
              <div className="rounded-2xl border border-black/[0.07] bg-white p-7 sm:p-8 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#94a3b8] m-0 mb-4">{page.teamTitle || labels.teamTitle}</p>
                <ul className="m-0 p-0 list-none divide-y divide-black/[0.06]">
                  {page.team.map((member) => (
                    <li key={member.name} className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-4 py-3 first:pt-0 last:pb-0">
                      <span className="text-sm font-semibold text-[#0f172a] shrink-0 sm:min-w-[9rem]">{member.name}</span>
                      <span className="text-sm text-[#5b6577]">{member.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="bg-[#0f172a] py-20 md:py-24 text-white text-center">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <p className="text-[clamp(1.6rem,3.2vw,2.4rem)] font-semibold tracking-[-0.03em] m-0 mb-8 max-w-[26ch] mx-auto leading-[1.15]">{labels.closingNote}</p>
          <Button href="/contacto" variant="pill" className="mx-auto !h-12 !px-8">{labels.cta}</Button>
        </div>
      </section>

      <section className="py-20 md:py-24 border-b border-black/[0.05]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#0f172a] m-0 mb-8">{labels.othersTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {others.map((a) => (
              <a
                key={a.id}
                href={`/actor/${a.id}`}
                className="group no-underline flex items-center gap-3.5 rounded-2xl border border-black/[0.07] bg-[#fafbfd] p-3.5 hover:bg-white hover:border-[#0f6cbd]/30 hover:shadow-[0_10px_28px_rgba(15,108,189,0.10)] transition-all"
              >
                <Avatar actor={a} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#0f172a] truncate">{a.name.split(' · ')[0]}</span>
                  <span className="block text-xs text-[#64748b] truncate mt-0.5">{a.tagline}</span>
                </span>
                <span className="text-[#94a3b8] group-hover:text-[#0f6cbd] transition-colors" aria-hidden>→</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
