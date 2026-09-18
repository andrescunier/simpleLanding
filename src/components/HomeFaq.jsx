import { useId, useState } from 'react'
import { useLang } from '../i18n'
import Eyebrow from './ui/Eyebrow'
import Reveal from './ui/Reveal'
import Button from './ui/Button'

function Item({ q, a, open, onToggle, id }) {
  return (
    <div className={`border-b border-black/[0.08] ${open ? 'faq-open' : ''}`}>
      <h3 className="m-0">
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-6 py-5 text-left text-[1.05rem] font-semibold tracking-[-0.01em] text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--voltage)] sm:text-lg"
        >
          {q}
          <span
            className={`relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
              open ? 'border-transparent bg-[var(--voltage)]' : 'border-black/15 bg-white'
            }`}
            aria-hidden="true"
          >
            <span className="absolute h-[2px] w-3.5 rounded bg-[var(--ink)]" />
            <span className={`absolute h-3.5 w-[2px] rounded bg-[var(--ink)] transition-transform duration-300 ${open ? 'rotate-90 opacity-0' : ''}`} />
          </span>
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-btn`}
        className="faq-panel grid"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <p className="m-0 pb-6 max-w-[64ch] text-base leading-relaxed text-[#4b5563]">{a}</p>
        </div>
      </div>
    </div>
  )
}

export default function HomeFaq() {
  const { t } = useLang()
  const f = t.home.faq
  const [open, setOpen] = useState(0)
  const baseId = useId()

  return (
    <section className="bg-[var(--paper)] py-14 md:py-20 border-b border-black/[0.05]">
      <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow className="!mb-3">{f.eyebrow}</Eyebrow>
          <h2
            className="m-0 mb-3 text-[clamp(1.75rem,3.8vw,2.6rem)] font-semibold tracking-[-0.035em] text-[var(--ink)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {f.title}
          </h2>
          <p className="m-0 mb-5 text-base leading-relaxed text-[#4b5563] sm:text-lg">{f.body}</p>
          <Button href="/contacto" variant="secondary">{f.cta}</Button>
        </Reveal>

        <Reveal delay={100} className="min-w-0 border-t border-black/[0.08]">
          {f.items.map((it, i) => (
            <Item
              key={it.q}
              id={`${baseId}-${i}`}
              q={it.q}
              a={it.a}
              open={open === i}
              onToggle={() => setOpen(open === i ? -1 : i)}
            />
          ))}
        </Reveal>
      </div>
    </section>
  )
}
