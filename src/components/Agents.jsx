import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import PitchCard from './ui/PitchCard'
import PitchBackdrop from './PitchBackdrop'

export default function Agents() {
  const { t } = useLang()

  return (
    <section id="catalogo" className="relative overflow-hidden border-b border-black/[0.06] bg-[#f5f5f1] py-16 md:py-24">
      <PitchBackdrop variant="light" />
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <SectionHeader
          eyebrow={t.agents.eyebrow}
          title={t.agents.h2}
          para={t.agents.para}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {t.agents.levels.map((l, i) => (
            <PitchCard key={l.name} className="p-4">
              <p className="text-[11px] font-semibold tabular-nums text-[#0a7350] mb-2 m-0">
                {String(i + 1).padStart(2, '0')}
              </p>
              <h3 className="text-sm font-semibold text-text-primary mb-1.5 m-0">{l.name}</h3>
              <p className="text-xs leading-relaxed text-text-secondary m-0">{l.desc}</p>
            </PitchCard>
          ))}
        </div>
      </div>
    </section>
  )
}
