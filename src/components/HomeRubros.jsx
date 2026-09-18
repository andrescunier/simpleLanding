import { useLang } from '../i18n'
import Eyebrow from './ui/Eyebrow'
import Reveal from './ui/Reveal'

const ICONS = {
  alimentos: (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden>
      <path d="M3 8l9-4 9 4-9 4-9-4z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M3 8v8l9 4 9-4V8M12 12v8" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  ),
  hoteleria: (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden>
      <path d="M3 19V10a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9M3 15h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  holding: (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden>
      <rect x="3" y="4" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13" y="4" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <rect x="8" y="14" width="8" height="7" rx="2" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  retail: (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden>
      <path d="M3 9l1.5-4h15L21 9M3 9h18v3a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V9z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M5 14v6h14v-6" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  ),
}

export default function HomeRubros() {
  const { t } = useLang()
  const { rubros } = t.home

  return (
    <section className="bg-white py-20 md:py-24 border-b border-black/[0.05]">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 text-center">
        <Reveal>
          {rubros.eyebrow && <Eyebrow className="!mb-4">{rubros.eyebrow}</Eyebrow>}
          <h2 className="text-[clamp(1.85rem,4vw,2.85rem)] font-semibold tracking-[-0.035em] text-[var(--ink)] m-0 mb-4 max-w-[22ch] mx-auto" style={{ fontFamily: 'var(--font-display)' }}>
            {rubros.title}
          </h2>
          {rubros.subtitle && (
            <p className="m-0 mb-10 text-base sm:text-lg leading-relaxed text-[#5b6370] max-w-[48ch] mx-auto">
              {rubros.subtitle}
            </p>
          )}
        </Reveal>
        <Reveal stagger={90} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-left">
          {t.hero.paths.map((p) => (
            <a
              key={p.id}
              href={`/casos/${p.id}`}
              className="group card-hover no-underline flex flex-col rounded-2xl border border-black/[0.07] bg-[var(--paper)] p-6 hover:bg-white hover:border-[var(--voltage)]/60"
            >
              <span className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-black/[0.06] text-[var(--ink)] group-hover:bg-[var(--ink)] group-hover:text-[var(--voltage)] group-hover:border-[var(--ink)] transition-colors">
                {ICONS[p.id] || ICONS.retail}
              </span>
              <span className="block text-[1.05rem] font-semibold tracking-[-0.02em] text-[var(--ink)]">{p.label}</span>
              <span className="block text-[0.92rem] text-[#4b5563] mt-1.5 leading-relaxed">{p.hint}</span>
              {rubros.cta && (
                <span className="mt-5 text-sm font-semibold text-[var(--voltage-deep)]">{rubros.cta}</span>
              )}
            </a>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
