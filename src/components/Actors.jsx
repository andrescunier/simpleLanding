import { useState } from 'react'
import { useLang } from '../i18n'
import DarwinStaffCard from './DarwinStaffCard'

const LANE_AVATAR = {
  ops: ['#2563eb', '#0b1220'],
  sales: ['#0e7490', '#0b1220'],
  content: ['#b45309', '#0b1220'],
  eng: ['#475569', '#0b1220'],
  compliance: ['#1e40af', '#0b1220'],
}

const LANE_RING = {
  ops: 'ring-accent/50',
  sales: 'ring-cyan-600/45',
  content: 'ring-amber-600/45',
  eng: 'ring-slate-400/40',
  compliance: 'ring-sky-600/45',
}

export function Avatar({ actor, size = 'md', ring = false, ringOffset = 'dark' }) {
  const [broken, setBroken] = useState(false)
  const cls = {
    sm: 'w-9 h-9 rounded-full text-[10px]',
    md: 'w-12 h-12 rounded-full text-xs',
    picker: 'w-12 h-12 sm:w-14 sm:h-14 rounded-full text-sm',
    heroCard: 'w-full aspect-[4/5] max-h-[92px] rounded-xl text-sm',
    heroPortrait: 'w-full aspect-[4/5] max-h-[200px] rounded-xl text-xl',
    lg: 'w-20 h-20 sm:w-24 sm:h-24 rounded-2xl text-lg',
    xl: 'w-36 h-36 sm:w-44 sm:h-44 rounded-2xl text-2xl',
    hero: 'w-full aspect-[4/5] max-h-[300px] rounded-2xl text-3xl',
  }[size]
  const initials = (actor.name || '?')
    .split(/[\s·]+/)
    .filter((p) => /^[\p{L}]/u.test(p))
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const [tone, base] = LANE_AVATAR[actor.lane] || LANE_AVATAR.ops
  const ringCls = ring
    ? `ring-2 ${LANE_RING[actor.lane] || LANE_RING.ops} ring-offset-2 ${ringOffset === 'light' ? 'ring-offset-white' : 'ring-offset-surface-dark'}`
    : ''

  if (broken) {
    return (
      <span
        className={`${cls} ${ringCls} relative inline-flex items-center justify-center shrink-0 overflow-hidden border border-white/10 text-white font-semibold tracking-wide`}
        style={{ background: `radial-gradient(circle at 28% 22%, ${tone} 0%, ${base} 78%)` }}
        aria-label={actor.name}
      >
        <span
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 0.6px, transparent 0.6px)', backgroundSize: '6px 6px' }}
          aria-hidden
        />
        <span className="relative">{initials}</span>
      </span>
    )
  }

  return (
    <img
      src={`/${actor.id}.jpg`}
      alt={actor.name}
      onError={() => setBroken(true)}
      className={`${cls} ${ringCls} object-cover object-top shrink-0 border border-white/10 bg-surface-card`}
    />
  )
}

const LANE_ORDER = ['ops', 'sales', 'content', 'compliance', 'eng']

export default function Actors() {
  const { t } = useLang()
  const actors = t.actors.list
  const lanes = LANE_ORDER.filter((lane) => actors.some((a) => a.lane === lane))

  return (
    <section id="agentes" className="relative overflow-hidden py-20 md:py-28 bg-[#f6f7fb] border-b border-black/[0.05]">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <div className="max-w-[760px] mb-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#94a3b8] m-0 mb-4">{t.actors.eyebrow}</p>
          <h2 className="text-[clamp(1.85rem,4vw,2.85rem)] font-semibold tracking-[-0.035em] text-[#0f172a] m-0 mb-4">
            {t.actors.h2Before}
            <span className="text-[#0f6cbd]">{t.actors.h2Highlight}</span>
            {t.actors.h2After}
          </h2>
          <p className="m-0 text-base sm:text-lg leading-relaxed text-[#5b6577] max-w-[60ch]">{t.actors.para}</p>
        </div>

        <div className="space-y-12">
          {lanes.map((lane) => (
            <div key={lane}>
              <div className="flex items-center gap-3 mb-5">
                <h3 className="m-0 text-sm font-semibold uppercase tracking-[0.12em] text-[#0f172a]">
                  {t.actors.lanes[lane]}
                </h3>
                <span className="h-px flex-1 bg-black/[0.08]" aria-hidden />
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {actors.filter((a) => a.lane === lane).map((a) => (
                  <DarwinStaffCard key={a.id} actor={a} cta={t.actors.compactCta + ' →'} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-black/[0.06] bg-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-5 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-[#0f172a] m-0 mb-1.5 tracking-tight">{t.actors.hubTitle}</h3>
            <p className="text-[0.95rem] text-[#5b6577] leading-relaxed m-0">{t.actors.hubPara}</p>
          </div>
          <a
            href="/contacto"
            className="no-underline inline-flex h-11 items-center justify-center rounded-full bg-[#0f6cbd] px-6 text-sm font-semibold text-white hover:bg-[#115ea3] transition-colors shrink-0"
          >
            {t.actors.platformCta} →
          </a>
        </div>
        <p className="mt-4 text-xs text-[#94a3b8] m-0">{t.actors.platformNote}</p>
      </div>
    </section>
  )
}
