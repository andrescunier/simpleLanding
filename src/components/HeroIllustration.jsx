import { useLang } from '../i18n'
import DarwinStaffCard from './DarwinStaffCard'
import { Avatar } from './Actors'

function AlertToast({ copy, className = '' }) {
  return (
    <div className={`flex items-start gap-3 rounded-xl border border-black/[0.07] bg-white px-3.5 py-3 shadow-[0_16px_40px_-16px_rgba(15,23,42,0.3)] ${className}`}>
      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f8efdc] text-[#b45309]">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
          <path d="M12 3l9 16H3l9-16z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 10v4M12 17v.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
      <div className="min-w-0">
        <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#b45309]">{copy.alertTag}</p>
        <p className="m-0 mt-0.5 text-[12px] leading-snug text-[#10131a]">{copy.alertBody}</p>
      </div>
    </div>
  )
}

function Pill({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-[#10131a] px-3 py-1.5 text-[11px] font-medium text-white shadow-[0_10px_24px_-10px_rgba(15,23,42,0.5)] ${className}`}>
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#1ec98a]" aria-hidden />
      {children}
    </span>
  )
}

function OpsBoard({ copy, actor, highlight }) {
  const kpis = copy.kpis || []
  const name = actor ? actor.name.split(' · ')[0] : ''

  return (
    <div className="rounded-2xl border border-black/[0.07] bg-white shadow-[0_24px_60px_-20px_rgba(15,23,42,0.28)] overflow-hidden">
      <div className="flex items-center gap-3 border-b border-black/[0.06] bg-[#f7f8f5] px-4 py-3">
        {actor && <Avatar actor={actor} size="sm" />}
        <div className="min-w-0">
          <p className="m-0 text-sm font-semibold text-[#10131a] leading-tight">{copy.boardTitle}</p>
          <p className="m-0 mt-0.5 text-[11px] text-[#5b6370] leading-tight">{copy.boardMeta}</p>
        </div>
        <span className="ml-auto rounded-full bg-[#e8f7f0] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0a7350]">
          {copy.boardBadge}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-px bg-black/[0.06]">
        {kpis.map((kpi) => {
          const on = highlight && kpi.id === highlight
          return (
            <div
              key={kpi.id}
              className={`px-4 py-3.5 transition-colors duration-500 ${on ? 'bg-[#e8f7f0]' : 'bg-white'}`}
            >
              <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6f7680]">{kpi.label}</p>
              <p className="m-0 mt-1 text-[1.05rem] font-semibold tracking-[-0.02em] text-[#10131a]">{kpi.value}</p>
              <p className="m-0 mt-0.5 text-[11px] text-[#5b6370]">{kpi.source}</p>
            </div>
          )
        })}
      </div>

      {name && (
        <p className="m-0 border-t border-black/[0.06] px-4 py-2.5 text-[11px] text-[#5b6370]">
          {copy.boardFoot?.replace('{name}', name) || copy.systemsTag}
        </p>
      )}
    </div>
  )
}

const SCENE_HIGHLIGHT = {
  1: 'stock',
  2: 'collect',
  3: 'collect',
  5: 'channel',
  6: 'countries',
  7: 'stock',
}

export default function HeroIllustration({ scene = 0 }) {
  const { t } = useLang()
  const copy = t.hero.illustration
  const ids = copy.featured || ['andi', 'augusto']
  const [opsActor, cardActor] = ids
    .map((id) => t.actors.list.find((a) => a.id === id))
    .filter(Boolean)

  if (!opsActor) return null

  const highlight = SCENE_HIGHLIGHT[scene] || copy.kpis?.[0]?.id
  const cardCta = (actor) => copy.cardCta.replace('{name}', actor.name.split(' · ')[0])

  return (
    <div className="relative mx-auto w-full max-w-[400px] lg:max-w-[520px] lg:ml-auto lg:min-h-[520px]">
      <div
        className="pointer-events-none absolute -inset-x-6 -inset-y-4 rounded-[2.25rem] bg-[radial-gradient(circle_at_30%_20%,rgba(30,201,138,0.14),transparent_55%),radial-gradient(circle_at_85%_85%,rgba(99,102,241,0.12),transparent_50%)] lg:-inset-x-10 lg:-inset-y-8"
        aria-hidden
      />

      <div className="relative lg:hidden">
        <OpsBoard copy={copy} actor={opsActor} highlight={highlight} />
        <AlertToast copy={copy} className="relative z-[3] -mt-3 ml-auto w-[88%] max-w-[320px]" />
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Pill>{copy.reportPill}</Pill>
          <Pill>{copy.countriesPill}</Pill>
        </div>
      </div>

      <div className="relative hidden lg:block lg:min-h-[520px]">
        <div className="absolute right-0 top-0 z-[2] w-[360px]">
          <OpsBoard copy={copy} actor={opsActor} highlight={highlight} />
        </div>

        <AlertToast copy={copy} className="absolute right-4 top-[292px] z-[4] w-[280px] rotate-1" />

        {cardActor && (
          <DarwinStaffCard
            actor={cardActor}
            cta={cardCta(cardActor)}
            className="absolute bottom-0 left-0 z-[3] w-[210px] -rotate-2"
          />
        )}

        <Pill className="absolute left-2 top-[168px] z-[5]">{copy.reportPill}</Pill>
        <Pill className="absolute right-8 bottom-8 z-[5]">{copy.countriesPill}</Pill>
      </div>
    </div>
  )
}
