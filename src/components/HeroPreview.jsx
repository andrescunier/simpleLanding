import { motion } from 'framer-motion'
import { useLang } from '../i18n'

export default function HeroPreview() {
  const { t } = useLang()
  const d = t.hero.liveDemo

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.1 }}
      className="w-full min-w-0 rounded-2xl border border-border-dark bg-[#0b1118] text-white shadow-[0_30px_80px_-35px_rgba(0,0,0,0.65)] overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-white/[0.025]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
          <span className="text-xs font-semibold text-white/80 truncate">{d.title}</span>
        </div>
        <span className="text-[10px] uppercase tracking-[0.14em] text-emerald-300 shrink-0">{d.status}</span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="rounded-xl border border-white/10 bg-white/[0.035] p-3.5 mb-4">
          <p className="text-[10px] uppercase tracking-[0.13em] text-white/35 mb-1.5 m-0">{d.requestLabel}</p>
          <p className="text-sm text-white/80 leading-relaxed m-0">{d.request}</p>
        </div>

        <div className="mb-4">
          {d.flowLabel && (
            <p className="text-[10px] uppercase tracking-[0.13em] text-white/35 mb-2 m-0">{d.flowLabel}</p>
          )}
          <div className="flex items-center">
            {d.steps.map((step, i) => (
              <div key={step} className="flex min-w-0 flex-1 items-center">
                <div className={`min-w-0 flex-1 rounded-lg border px-1 py-2 text-center ${
                  i === d.steps.length - 1
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
                    : 'border-white/10 bg-[#0b1118] text-white/70'
                }`}>
                  <span className="block text-[8px] tabular-nums text-white/35">{String(i + 1).padStart(2, '0')}</span>
                  <span className="block text-[9px] sm:text-[11px] leading-tight font-medium whitespace-nowrap">{step}</span>
                </div>
                {i < d.steps.length - 1 && (
                  <span className="shrink-0 px-0.5 text-[10px] text-white/30" aria-hidden="true">→</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 mb-4">
          <div className="rounded-xl border border-accent/25 bg-accent/[0.08] p-3.5">
            <p className="text-[10px] uppercase tracking-[0.13em] text-[#d9f5ea]/70 mb-2 m-0">{d.analysisLabel}</p>
            <ul className="space-y-1.5 m-0 p-0 list-none">
              {d.analysis.map(item => (
                <li key={item} className="text-[11px] text-white/60 leading-snug flex gap-2">
                  <span className="text-emerald-300 shrink-0">✓</span>{item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3.5">
            <p className="text-[10px] uppercase tracking-[0.13em] text-white/35 mb-2 m-0">{d.curationLabel}</p>
            <p className="text-[11px] text-white/60 leading-relaxed m-0">{d.curation}</p>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] p-3.5">
          <p className="text-[10px] uppercase tracking-[0.13em] text-emerald-300/75 mb-1.5 m-0">{d.responseLabel}</p>
          <p className="text-sm text-white/80 leading-relaxed m-0">{d.response}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3 border-t border-white/10 bg-white/[0.02]">
        {d.audit.map(item => (
          <span key={item} className="text-[10px] text-white/35">{item}</span>
        ))}
      </div>
    </motion.div>
  )
}
