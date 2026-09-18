import { useLang } from '../i18n'
import Reveal from './ui/Reveal'
import { Avatar } from './Actors'

/* ---------- Mocks HTML (pantallas compuestas en la paleta, sin imÃ¡genes) ---------- */

function Frame({ children, title }) {
  return (
    <div className="card-hover overflow-hidden rounded-[1.4rem] border border-black/[0.08] bg-white shadow-[0_28px_70px_-32px_rgba(16,19,26,0.4)]">
      <div className="flex items-center gap-2 border-b border-black/[0.06] bg-[var(--paper)] px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-black/15" aria-hidden="true" />
        <span className="h-2 w-2 rounded-full bg-black/15" aria-hidden="true" />
        <span className="h-2 w-2 rounded-full bg-black/15" aria-hidden="true" />
        <span className="ml-2 text-[11px] font-medium text-[#5b6370]">{title}</span>
      </div>
      {children}
    </div>
  )
}

function ChatMock({ m, actor }) {
  return (
    <Frame title={m.frame}>
      <div className="flex items-center gap-3 bg-[var(--ink)] px-4 py-3 text-white">
        {actor && <Avatar actor={actor} size="sm" />}
        <div className="leading-tight">
          <p className="m-0 text-sm font-semibold">{m.name}</p>
          <p className="m-0 text-[11px] text-white/60">{m.status}</p>
        </div>
      </div>
      <div className="space-y-3 px-4 py-5" style={{ backgroundImage: 'radial-gradient(rgba(16,19,26,0.06) 1px, transparent 1px)', backgroundSize: '14px 14px' }}>
        <div className="flex justify-end">
          <p className="m-0 max-w-[82%] rounded-2xl rounded-br-md bg-[#dcf8e6] px-3.5 py-2.5 text-[14px] leading-snug text-[var(--ink)]">{m.q}</p>
        </div>
        <div className="max-w-[86%]">
          <p className="m-0 rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-[14px] leading-snug text-[var(--ink)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]">{m.a}</p>
          <p className="m-0 mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-2.5 py-1 text-[11px] font-medium text-white">
            <span className="inline-block h-1.5 w-1.5 rounded-[2px] bg-[var(--voltage)]" aria-hidden="true" />
            {m.source}
          </p>
        </div>
      </div>
    </Frame>
  )
}

function CollectionsMock({ m }) {
  return (
    <Frame title={m.frame}>
      <div className="p-4 sm:p-5">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5b6370]">{m.kicker}</p>
            <p className="m-0 text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)]" style={{ fontFamily: 'var(--font-display)' }}>{m.total}</p>
          </div>
          <span className="rounded-full bg-[var(--voltage)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--ink)]">{m.badge}</span>
        </div>
        <ul className="m-0 list-none divide-y divide-black/[0.06] p-0">
          {m.rows.map((r) => (
            <li key={r.who} className="flex items-center gap-3 py-2.5">
              <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-[2px] bg-[var(--ink)]" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-sm text-[var(--ink)]">{r.who}</span>
              <span className="text-sm font-semibold text-[var(--ink)]">{r.amount}</span>
              <span className={`w-[92px] shrink-0 text-right text-[11px] font-medium ${r.ok ? 'text-[var(--voltage-deep)]' : 'text-[#5b6370]'}`}>{r.state}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 mt-4 inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] px-2.5 py-1 text-[11px] text-[#4b5563]">
          <span className="inline-block h-0 w-0 border-x-[5px] border-b-[8px] border-x-transparent border-b-[var(--ink)]" aria-hidden="true" />
          {m.approval}
        </p>
      </div>
    </Frame>
  )
}

function HotelMock({ m, actor }) {
  return (
    <Frame title={m.frame}>
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto]">
        <div className="p-4 sm:p-5">
          <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5b6370]">{m.kicker}</p>
          <p className="m-0 mt-1 text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]" style={{ fontFamily: 'var(--font-display)' }}>{m.title}</p>
          <dl className="m-0 mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
            {m.fields.map((f) => (
              <div key={f.k}>
                <dt className="text-[11px] text-[#5b6370]">{f.k}</dt>
                <dd className="m-0 text-sm font-medium text-[var(--ink)]">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col justify-between gap-4 border-t border-black/[0.06] bg-[var(--paper)] p-4 sm:w-[200px] sm:border-l sm:border-t-0 sm:p-5">
          <div className="flex items-center gap-2">
            {actor && <Avatar actor={actor} size="sm" />}
            <div className="leading-tight">
              <p className="m-0 text-sm font-semibold text-[var(--ink)]">{m.name}</p>
              <p className="m-0 text-[11px] text-[#5b6370]">{m.role}</p>
            </div>
          </div>
          <ul className="m-0 list-none space-y-2 p-0">
            {m.steps.map((s, i) => (
              <li key={s} className="flex items-center gap-2 text-[12px] text-[var(--ink)]">
                <span className={`inline-flex h-4 w-4 items-center justify-center rounded-full ${i < m.steps.length - 1 ? 'bg-[var(--voltage)]' : 'border border-black/20'}`} aria-hidden="true">
                  {i < m.steps.length - 1 && (
                    <svg width="9" height="9" viewBox="0 0 10 10" fill="none"><path d="M2 5l2 2 4-4" stroke="#10131a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  )}
                </span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Frame>
  )
}

const MOCKS = { chat: ChatMock, collections: CollectionsMock, hotel: HotelMock }

/* ---------- SecciÃ³n ---------- */

export default function HomeStories() {
  const { t } = useLang()
  const s = t.home.stories

  return (
    <section className="relative overflow-hidden bg-white py-20 md:py-28 border-b border-black/[0.05]">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 space-y-20 md:space-y-28">
        {s.items.map((item, i) => {
          const Mock = MOCKS[item.mock.kind]
          const actor = item.mock.actor ? t.actors.list.find((a) => a.id === item.mock.actor) : null
          const flip = i % 2 === 1
          return (
            <div
              key={item.id}
              className={`grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16 ${flip ? 'lg:[&>*:first-child]:order-2' : ''}`}
            >
              <Reveal className="min-w-0">
                <p className="m-0 mb-4 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5b6370]">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--voltage)]" aria-hidden="true" />
                  {item.kicker}
                </p>
                <h2
                  className="m-0 mb-5 text-[clamp(1.85rem,3.6vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--ink)]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {item.titleA}
                  <strong className="font-extrabold text-[var(--voltage-deep)]">{item.titleB}</strong>
                  {item.titleC}
                </h2>
                <p className="m-0 mb-6 max-w-[48ch] text-base leading-relaxed text-[#4b5563] sm:text-lg">{item.body}</p>
                <a
                  href={item.href}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink)] no-underline hover:text-[var(--voltage-deep)]"
                >
                  {item.cta}
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </Reveal>
              <Reveal delay={120} className="min-w-0">
                <Mock m={item.mock} actor={actor} />
              </Reveal>
            </div>
          )
        })}
      </div>
    </section>
  )
}
