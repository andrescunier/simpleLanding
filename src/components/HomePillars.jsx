import { useLang } from '../i18n'
import Eyebrow from './ui/Eyebrow'
import Reveal from './ui/Reveal'

/* Micro-ilustraciones geométricas: círculo = agente, cuadrado = API, triángulo = decisión humana */
const ART = {
  agents: (
    <svg viewBox="0 0 160 120" className="h-full w-full" fill="none" aria-hidden="true">
      <circle cx="80" cy="60" r="34" fill="#1ec98a" />
      <path d="M80 26a34 34 0 0 1 0 68z" fill="#0f9f6c" />
      <circle cx="30" cy="30" r="8" fill="#f4f5f0" fillOpacity="0.9" />
      <circle cx="132" cy="92" r="6" fill="#f4f5f0" fillOpacity="0.7" />
      <circle cx="128" cy="28" r="4" fill="#1ec98a" />
      <path d="M38 34 L52 46" stroke="#f4f5f0" strokeOpacity="0.5" strokeWidth="1.5" />
      <path d="M126 88 L110 78" stroke="#f4f5f0" strokeOpacity="0.5" strokeWidth="1.5" />
      <g className="pillar-orbit">
        <circle cx="80" cy="14" r="3.5" fill="#f4f5f0" />
      </g>
    </svg>
  ),
  apis: (
    <svg viewBox="0 0 160 120" className="h-full w-full" fill="none" aria-hidden="true">
      <rect x="22" y="22" width="34" height="34" rx="6" fill="#f4f5f0" />
      <rect x="63" y="22" width="34" height="34" rx="6" fill="#f4f5f0" fillOpacity="0.55" />
      <rect x="104" y="22" width="34" height="34" rx="6" fill="#f4f5f0" fillOpacity="0.3" />
      <rect x="22" y="64" width="34" height="34" rx="6" fill="#f4f5f0" fillOpacity="0.3" />
      <rect x="63" y="64" width="34" height="34" rx="6" fill="#1ec98a" />
      <rect x="104" y="64" width="34" height="34" rx="6" fill="#f4f5f0" fillOpacity="0.55" />
      <path d="M39 56v8M80 56v8M121 56v8M56 39h7M97 39h7M56 81h7M97 81h7" stroke="#1ec98a" strokeWidth="2" strokeLinecap="round" className="pillar-pulse" />
    </svg>
  ),
  human: (
    <svg viewBox="0 0 160 120" className="h-full w-full" fill="none" aria-hidden="true">
      <path d="M80 22 L124 96 H36 Z" fill="#f4f5f0" />
      <path d="M80 22 L124 96 H80 Z" fill="#f4f5f0" fillOpacity="0.6" />
      <circle cx="80" cy="72" r="10" fill="#1ec98a" />
      <path d="M75.5 72.5l3 3 6-6.5" stroke="#10131a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="28" cy="88" r="4" fill="#1ec98a" className="pillar-blink" />
      <circle cx="136" cy="30" r="4" fill="#1ec98a" className="pillar-blink" style={{ animationDelay: '0.9s' }} />
    </svg>
  ),
}

const SHAPE = {
  agents: <span className="inline-block h-3 w-3 rounded-full bg-[var(--voltage)]" aria-hidden="true" />,
  apis: <span className="inline-block h-3 w-3 rounded-[2px] bg-[var(--ink)]" aria-hidden="true" />,
  human: (
    <span
      className="inline-block h-0 w-0 border-x-[6px] border-b-[11px] border-x-transparent border-b-[var(--ink)]"
      aria-hidden="true"
    />
  ),
}

export default function HomePillars() {
  const { t } = useLang()
  const p = t.home.pillars

  return (
    <section className="relative overflow-hidden bg-[var(--paper)] py-14 md:py-20 border-b border-black/[0.05]">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6">
        <Reveal className="max-w-[60ch]">
          <Eyebrow className="!mb-3">{p.eyebrow}</Eyebrow>
          <h2
            className="text-[clamp(1.75rem,3.8vw,2.6rem)] font-semibold tracking-[-0.035em] text-[var(--ink)] m-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {p.title}
          </h2>
        </Reveal>

        <Reveal stagger={100} className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {p.items.map((item) => (
            <article
              key={item.id}
              className="card-hover flex flex-col overflow-hidden rounded-[1.4rem] border border-black/[0.06] bg-white shadow-[0_4px_24px_rgba(15,23,42,0.04)]"
            >
              <div className="relative aspect-[16/9] bg-[var(--ink)] p-5 md:aspect-[4/3] md:p-6">
                <div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(244,245,240,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(244,245,240,0.08) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                />
                <div className="relative h-full w-full">{ART[item.id]}</div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="m-0 mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5b6370]">
                  {SHAPE[item.id]}
                  {item.kicker}
                </p>
                <h3
                  className="m-0 mb-2 text-[1.35rem] font-semibold tracking-[-0.03em] text-[var(--ink)]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {item.title}
                </h3>
                <p className="m-0 text-[0.95rem] leading-relaxed text-[#4b5563]">{item.body}</p>
              </div>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
