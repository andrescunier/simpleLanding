import { useLang } from '../i18n'
import Eyebrow from './ui/Eyebrow'
import Button from './ui/Button'
import Reveal from './ui/Reveal'
import StaffCard from './StaffCard'

export default function HomeStaffPreview() {
  const { t } = useLang()
  const { staff } = t.home
  const featured = staff.featured
    .map((id) => t.actors.list.find((a) => a.id === id))
    .filter(Boolean)

  return (
    <section className="relative overflow-hidden bg-white py-14 md:py-20 border-b border-black/[0.05]">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <Reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[48ch]">
            <Eyebrow className="!mb-3">{staff.eyebrow}</Eyebrow>
            <h2
              className="text-[clamp(1.75rem,3.8vw,2.6rem)] font-semibold tracking-[-0.035em] m-0 mb-2 text-[var(--ink)]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {staff.title}
            </h2>
            <p className="m-0 text-base leading-relaxed text-[#5b6370] sm:text-lg">{staff.subtitle}</p>
          </div>
          <Button href="/staff" variant="secondary" className="shrink-0 self-start md:self-auto">
            {staff.cta}
          </Button>
        </Reveal>

        <div className="-mx-4 px-4 sm:mx-0 sm:px-0 mt-8">
          <Reveal
            stagger={70}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:pb-0"
          >
            {featured.map((actor) => (
              <StaffCard
                key={actor.id}
                actor={actor}
                cta={staff.hireCta.replace('{name}', actor.name.split(' · ')[0])}
                className="w-[74%] xs:w-[60%] sm:w-[44%] md:w-[34%] shrink-0 snap-start lg:w-auto"
              />
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
