import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import PitchCard from './ui/PitchCard'
import PitchBackdrop from './PitchBackdrop'
import { Avatar } from './Actors'

export default function SimpleBotsHub({ compact = false }) {
  const { t } = useLang()
  const hub = t.platformOps.simpleBots
  const voices = hub.hubVoiceIds
    .map((id) => t.actors.list.find((a) => a.id === id))
    .filter(Boolean)

  return (
    <section id="simple-bots" className={`relative overflow-hidden ${compact ? 'py-12 md:py-16' : 'py-16 md:py-24'} bg-[var(--ink)] text-white`}>
      <PitchBackdrop />
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <SectionHeader
          dark
          eyebrow={hub.eyebrow}
          title={hub.title}
          para={hub.para}
        />

        <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-3 mb-0' : 'lg:grid-cols-3 mb-10'} gap-4 mt-10`}>
          {hub.modes.map((mode) => (
            <PitchCard key={mode.title} dark className="p-5 h-full">
              <h3 className="text-base font-semibold text-white m-0 mb-2">{mode.title}</h3>
              <p className="text-sm leading-relaxed text-white/55 m-0 mb-4">{mode.body}</p>
              <ul className="m-0 p-0 list-none space-y-2">
                {mode.examples.map((ex) => (
                  <li key={ex} className="text-xs font-mono text-[#d9f5ea]/90 bg-white/[0.06] rounded-lg px-3 py-2 border border-white/10">
                    {ex}
                  </li>
                ))}
              </ul>
            </PitchCard>
          ))}
        </div>

        {!compact && (
          <PitchCard dark className="p-5 mb-8 max-w-[720px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60 m-0 mb-2">{hub.prefixLabel}</p>
            <p className="text-sm text-white/70 m-0 leading-relaxed">{hub.prefixNote}</p>
          </PitchCard>
        )}

        {!compact && (
        <div>
          <h3 className="text-lg font-semibold text-white m-0 mb-1">{hub.rosterTitle}</h3>
          <p className="text-sm text-white/50 m-0 mb-6">{hub.rosterNote}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {voices.map((actor) => (
              <a
                key={actor.id}
                href={`/actor/${actor.id}`}
                className="no-underline group rounded-xl border border-white/10 bg-white/[0.04] p-3 hover:bg-white/[0.08] hover:border-white/20 transition-colors"
              >
                <Avatar actor={actor} size="md" ring />
                <p className="mt-2 mb-0.5 text-xs font-semibold text-white truncate">{actor.name.split(' · ')[0]}</p>
                <p className="m-0 text-[10px] text-white/60 truncate">{actor.badge}</p>
              </a>
            ))}
          </div>
        </div>
        )}
      </div>
    </section>
  )
}
