import { useId, useRef, useState } from 'react'
import { useLang } from '../i18n'
import Eyebrow from './ui/Eyebrow'
import Reveal from './ui/Reveal'

/* Mini-diagramas por concepto */
const DIAGRAM = {
  data: (
    <svg viewBox="0 0 320 180" className="h-full w-full" fill="none" aria-hidden="true">
      <rect x="24" y="60" width="72" height="60" rx="10" fill="#f4f5f0" />
      <text x="60" y="95" textAnchor="middle" fontSize="12" fontWeight="700" fill="#10131a" style={{ fontFamily: 'var(--font-sans)' }}>ERP</text>
      <path d="M96 90 H 190" stroke="#1ec98a" strokeWidth="2" strokeDasharray="4 6" className="tab-flow" />
      <circle cx="236" cy="90" r="34" fill="#1ec98a" />
      <path d="M236 56a34 34 0 0 1 0 68z" fill="#0f9f6c" />
      <text x="236" y="150" textAnchor="middle" fontSize="11" fontWeight="600" fill="#f4f5f0" fillOpacity="0.7" letterSpacing="1.5" style={{ fontFamily: 'var(--font-sans)' }}>AGENTE</text>
      <text x="60" y="150" textAnchor="middle" fontSize="11" fontWeight="600" fill="#f4f5f0" fillOpacity="0.7" letterSpacing="1.5" style={{ fontFamily: 'var(--font-sans)' }}>SISTEMA</text>
    </svg>
  ),
  evidence: (
    <svg viewBox="0 0 320 180" className="h-full w-full" fill="none" aria-hidden="true">
      <rect x="40" y="40" width="240" height="56" rx="14" fill="#f4f5f0" />
      <text x="58" y="73" fontSize="13" fontWeight="600" fill="#10131a" style={{ fontFamily: 'var(--font-sans)' }}>Quedan 14 unidades.</text>
      <rect x="40" y="108" width="176" height="28" rx="14" fill="#10131a" stroke="#1ec98a" strokeOpacity="0.6" />
      <rect x="52" y="118" width="8" height="8" rx="2" fill="#1ec98a" />
      <text x="68" y="127" fontSize="11" fontWeight="600" fill="#f4f5f0" style={{ fontFamily: 'var(--font-sans)' }}>Tango · hace 2 s · cuenta 0412</text>
      <circle cx="262" cy="122" r="12" fill="#1ec98a" className="tab-pop" />
      <path d="M256.5 122l4 4 7.5-8" stroke="#10131a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  escalation: (
    <svg viewBox="0 0 320 180" className="h-full w-full" fill="none" aria-hidden="true">
      <circle cx="70" cy="90" r="30" fill="#1ec98a" />
      <path d="M70 60a30 30 0 0 1 0 60z" fill="#0f9f6c" />
      <path d="M100 90 H 160" stroke="#f4f5f0" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="4 6" className="tab-flow" />
      <path d="M200 52 L244 128 H156 Z" fill="#f4f5f0" />
      <path d="M200 52 L244 128 H200 Z" fill="#f4f5f0" fillOpacity="0.6" />
      <rect x="182" y="132" width="36" height="6" rx="3" fill="#1ec98a" className="tab-pop" />
      <text x="70" y="150" textAnchor="middle" fontSize="11" fontWeight="600" fill="#f4f5f0" fillOpacity="0.7" letterSpacing="1.5" style={{ fontFamily: 'var(--font-sans)' }}>AGENTE</text>
      <text x="200" y="160" textAnchor="middle" fontSize="11" fontWeight="600" fill="#f4f5f0" fillOpacity="0.7" letterSpacing="1.5" style={{ fontFamily: 'var(--font-sans)' }}>PERSONA</text>
    </svg>
  ),
}

export default function HomeConcepts() {
  const { t } = useLang()
  const c = t.home.concepts
  const [active, setActive] = useState(0)
  const tabsRef = useRef([])
  const baseId = useId()

  const onKey = (e) => {
    const n = c.items.length
    let next = null
    if (e.key === 'ArrowRight') next = (active + 1) % n
    if (e.key === 'ArrowLeft') next = (active - 1 + n) % n
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = n - 1
    if (next === null) return
    e.preventDefault()
    setActive(next)
    tabsRef.current[next]?.focus()
  }

  const item = c.items[active]

  return (
    <section className="relative overflow-hidden bg-[var(--ink)] py-20 md:py-28 text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(rgba(244,245,240,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(244,245,240,0.06) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, black, transparent)',
        }}
      />
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6">
        <Reveal className="max-w-[60ch]">
          <Eyebrow dark className="!mb-4">{c.eyebrow}</Eyebrow>
          <h2
            className="m-0 text-[clamp(1.85rem,4vw,2.85rem)] font-semibold tracking-[-0.035em]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {c.title}
          </h2>
        </Reveal>

        <Reveal delay={100} className="mt-10">
          <div role="tablist" aria-label={c.eyebrow} className="flex flex-wrap gap-2" onKeyDown={onKey}>
            {c.items.map((it, i) => {
              const on = i === active
              return (
                <button
                  key={it.id}
                  ref={(el) => { tabsRef.current[i] = el }}
                  role="tab"
                  type="button"
                  id={`${baseId}-tab-${i}`}
                  aria-selected={on}
                  aria-controls={`${baseId}-panel-${i}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--voltage)] ${
                    on
                      ? 'border-transparent bg-[var(--voltage)] text-[var(--ink)]'
                      : 'border-white/15 bg-white/[0.04] text-white/70 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <span className={`inline-block h-2 w-2 ${it.shape === 'circle' ? 'rounded-full' : it.shape === 'square' ? 'rounded-[1px]' : 'h-0 w-0 border-x-[4px] border-b-[7px] border-x-transparent'} ${on ? (it.shape === 'triangle' ? 'border-b-[var(--ink)]' : 'bg-[var(--ink)]') : (it.shape === 'triangle' ? 'border-b-[var(--voltage)]' : 'bg-[var(--voltage)]')}`} aria-hidden="true" />
                  {it.tab}
                </button>
              )
            })}
          </div>

          <div
            key={item.id}
            role="tabpanel"
            id={`${baseId}-panel-${active}`}
            aria-labelledby={`${baseId}-tab-${active}`}
            className="tab-panel mt-8 grid grid-cols-1 items-center gap-10 rounded-[1.6rem] border border-white/10 bg-white/[0.03] p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14"
          >
            <div className="min-w-0">
              <h3
                className="m-0 mb-3 text-[clamp(1.4rem,2.6vw,2rem)] font-semibold tracking-[-0.03em]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {item.title}
              </h3>
              <p className="m-0 mb-6 max-w-[48ch] text-base leading-relaxed text-white/70 sm:text-lg">{item.body}</p>
              <ul className="m-0 list-none space-y-2.5 p-0">
                {item.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-3 text-[15px] text-white/85">
                    <span className="mt-[7px] inline-block h-2 w-2 shrink-0 rounded-[2px] bg-[var(--voltage)]" aria-hidden="true" />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative aspect-[16/9] min-w-0 rounded-[1.2rem] border border-white/10 bg-[#161a22] p-4">
              {DIAGRAM[item.id]}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
