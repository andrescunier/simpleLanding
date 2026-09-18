import { useLang } from '../i18n'
import Eyebrow from './ui/Eyebrow'
import Reveal from './ui/Reveal'

const ICONS = {
  systems: (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden>
      <rect x="3" y="4" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="4" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="8.5" y="13" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  ops: (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden>
      <path d="M4 19V9l8-4 8 4v10" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 19v-6h6v6" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  ),
  markets: (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 12h16M12 4c2.5 2.8 3.8 5.8 3.8 8S14.5 17.2 12 20c-2.5-2.8-3.8-5.8-3.8-8S9.5 6.8 12 4z" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  people: (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden>
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16 8h5M18.5 5.5L21 8l-2.5 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
}

const TONES = {
  systems: 'bg-[var(--ink)] text-white',
  ops: 'bg-[var(--voltage)] text-[var(--ink)]',
  markets: 'bg-[var(--ink)] text-white',
  people: 'bg-[#e6e8e2] text-[var(--ink)]',
}

export default function HomeBenefits() {
  const { t } = useLang()
  const { benefits } = t.home

  return (
    <section className="relative overflow-hidden bg-[var(--paper)] py-20 md:py-28 border-b border-black/[0.05]">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 text-center">
        <Reveal>
          <Eyebrow className="!mb-4">{benefits.eyebrow}</Eyebrow>
          <h2 className="text-[clamp(1.85rem,4vw,2.85rem)] font-semibold tracking-[-0.035em] text-[var(--ink)] m-0 mb-12 max-w-[20ch] mx-auto" style={{ fontFamily: 'var(--font-display)' }}>
            {benefits.title}
          </h2>
        </Reveal>

        <Reveal stagger={90} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-left">
          {benefits.items.map((item) => (
            <article
              key={item.id}
              className="card-hover rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[0_4px_24px_rgba(15,23,42,0.04)]"
            >
              <div className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl ${TONES[item.id] || TONES.systems}`}>
                {ICONS[item.id] || ICONS.systems}
              </div>
              <h3 className="text-[1.05rem] font-semibold tracking-[-0.02em] text-[var(--ink)] m-0 mb-2">{item.title}</h3>
              <p className="m-0 text-[0.92rem] leading-relaxed text-[#4b5563]">{item.body}</p>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
