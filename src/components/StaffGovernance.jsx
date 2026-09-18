import { useLang } from '../i18n'
import Eyebrow from './ui/Eyebrow'

export default function StaffGovernance() {
  const { t } = useLang()
  const g = t.staffGov
  if (!g) return null

  return (
    <section className="relative overflow-hidden border-b border-black/[0.05] bg-[#f6f7fb] py-20 md:py-28">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <Eyebrow className="!mb-4">{g.eyebrow}</Eyebrow>
        <h2 className="text-[clamp(1.75rem,3.8vw,2.6rem)] font-semibold tracking-[-0.035em] text-[#0f172a] m-0 mb-4 max-w-[22ch]">
          {g.title}
        </h2>
        <p className="m-0 mb-10 max-w-[58ch] text-base sm:text-lg leading-relaxed text-[#5b6577]">
          {g.para}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <article className="rounded-2xl border border-black/[0.06] bg-white p-7">
            <h3 className="text-lg font-semibold text-[#0f172a] m-0 mb-4">{g.agentsTitle}</h3>
            <ul className="m-0 p-0 list-none space-y-3">
              {g.agents.map((line) => (
                <li key={line} className="text-[0.95rem] leading-relaxed text-[#5b6577] pl-4 relative before:content-[''] before:absolute before:left-0 before:top-[0.55em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#0f6cbd]">
                  {line}
                </li>
              ))}
            </ul>
          </article>
          <article className="rounded-2xl border border-black/[0.06] bg-white p-7">
            <h3 className="text-lg font-semibold text-[#0f172a] m-0 mb-4">{g.humansTitle}</h3>
            <ul className="m-0 p-0 list-none space-y-3">
              {g.humans.map((line) => (
                <li key={line} className="text-[0.95rem] leading-relaxed text-[#5b6577] pl-4 relative before:content-[''] before:absolute before:left-0 before:top-[0.55em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#0f172a]">
                  {line}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  )
}
