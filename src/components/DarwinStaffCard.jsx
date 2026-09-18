import { Avatar } from './Actors'

const LANE_PILL = {
  ops: 'bg-[#f0fbf6] text-[#085c40] border-[#e8f7f0]',
  sales: 'bg-cyan-50 text-cyan-800 border-cyan-100',
  content: 'bg-amber-50 text-amber-800 border-amber-100',
  eng: 'bg-slate-100 text-slate-700 border-slate-200',
  compliance: 'bg-[#f0fbf6] text-[#06452f] border-[#e8f7f0]',
}

export default function DarwinStaffCard({
  actor,
  cta,
  href,
  large = false,
  className = '',
}) {
  const name = actor.name.split(' · ')[0]
  const pill = LANE_PILL[actor.lane] || LANE_PILL.ops

  return (
    <a
      href={href || `/actor/${actor.id}`}
      className={`group card-hover flex flex-col no-underline rounded-2xl border border-black/[0.07] bg-white shadow-[0_8px_30px_rgba(15,23,42,0.07)] hover:border-[var(--voltage)]/60 ${className}`}
    >
      <div className={`p-4 ${large ? 'sm:p-5' : ''}`}>
        <span className={`inline-block mb-3 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ${pill}`}>
          {actor.badge}
        </span>
        <Avatar actor={actor} size={large ? 'heroPortrait' : 'heroCard'} ring ringOffset="light" />
        <h3 className={`mt-4 mb-1.5 font-semibold text-text-primary m-0 ${large ? 'text-lg' : 'text-base'}`}>
          {name}
        </h3>
        <p className={`m-0 leading-snug text-text-secondary ${large ? 'text-sm' : 'text-sm'}`}>
          {actor.tagline}
        </p>
      </div>
      <div className="mt-auto border-t border-black/[0.05] px-4 py-3">
        <span className="text-sm font-semibold text-[var(--voltage-deep)] group-hover:text-[var(--ink)] transition-colors">
          {cta}
        </span>
      </div>
    </a>
  )
}
