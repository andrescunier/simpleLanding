import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'

export default function Team() {
  const { t } = useLang()
  const team = t.team
  if (!team) return null

  return (
    <section id="quienes" className="relative overflow-hidden border-b border-black/[0.05] bg-white py-20 md:py-28">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <SectionHeader eyebrow={team.eyebrow} title={team.h2} para={team.para} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          {team.people.map((p) => {
            const initials = (p.fullName || p.name)
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase()
            return (
              <div key={p.linkedin} className="flex flex-col rounded-2xl border border-black/[0.07] bg-[#f7f8f5] p-7">
                <span className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#10131a] text-white text-base font-semibold tracking-wide">
                  {initials}
                </span>
                <h3 className="text-2xl font-semibold text-[#10131a] mb-0.5 m-0 tracking-[-0.02em]">{p.name}</h3>
                <p className="text-sm text-[#5b6370] mb-1 m-0">{p.fullName}</p>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0a7350] mb-4 m-0">{p.role}</p>
                <p className="text-[0.95rem] leading-relaxed text-[#5b6577] m-0">{p.bio}</p>
                <p className="mt-auto pt-6 m-0">
                  <a
                    href={p.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-[#0a7350] hover:text-[#085c40] no-underline"
                  >
                    {team.linkedin} →
                  </a>
                </p>
              </div>
            )
          })}
        </div>

        <div className="rounded-2xl border border-[#0a7350]/20 bg-[#e8f7f0] p-7 md:p-8 md:flex md:items-start md:gap-8">
          <h3 className="text-lg font-semibold text-[#10131a] mb-2 md:mb-0 m-0 md:w-[260px] shrink-0 tracking-tight">{team.methodTitle}</h3>
          <p className="text-[0.95rem] leading-relaxed text-[#2b3038] m-0">{team.methodBody}</p>
        </div>
      </div>
    </section>
  )
}
