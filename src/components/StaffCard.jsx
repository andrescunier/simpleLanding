import { useState } from 'react'

const LANE_DOT = {
  ops: 'bg-[var(--voltage)]',
  sales: 'bg-[#ffb454]',
  content: 'bg-[#ff7a9a]',
  eng: 'bg-[#7dd3fc]',
  compliance: 'bg-[#c4b5fd]',
}

export default function StaffCard({ actor, cta, className = '' }) {
  const [broken, setBroken] = useState(false)
  const name = actor.name.split(' · ')[0]
  const dot = LANE_DOT[actor.lane] || LANE_DOT.ops

  return (
    <a
      href={`/actor/${actor.id}`}
      className={`group card-hover flex flex-col overflow-hidden rounded-[1.4rem] border border-black/[0.07] bg-white no-underline shadow-[0_10px_34px_-16px_rgba(16,19,26,0.25)] hover:border-[var(--voltage)]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--voltage)] ${className}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#161a22]">
        {!broken ? (
          <img
            src={`/${actor.id}.jpg`}
            alt={actor.name}
            loading="lazy"
            decoding="async"
            onError={() => setBroken(true)}
            className="block h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-white/70">
            {name.slice(0, 1)}
          </div>
        )}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#10131a]/85 to-transparent"
          aria-hidden="true"
        />
        <span className="absolute left-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur">
          <span className={`inline-block h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
          {actor.badge}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3
          className="m-0 text-[1.25rem] font-semibold tracking-[-0.03em] text-[var(--ink)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {name}
        </h3>
        <p className="m-0 mt-1.5 text-sm leading-snug text-[#4b5563]">{actor.tagline}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--voltage-deep)] transition-colors group-hover:text-[var(--ink)]">
          {cta}
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
            <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </a>
  )
}
