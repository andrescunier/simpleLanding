import Button from './ui/Button'
import Reveal from './ui/Reveal'

/**
 * Cabecera de páginas interiores: mismo lenguaje que el hero (ink, cuadrícula, geometría ● ■ ▲).
 * `art` opcional: nodo a la derecha en desktop (ilustración, foto, mock).
 */
export default function PageIntro({
  eyebrow,
  title,
  description,
  highlights = [],
  ctaPrimary,
  ctaPrimaryHref,
  ctaSecondary,
  ctaSecondaryHref,
  art = null,
  compact = false,
}) {
  return (
    <section
      className={`page-intro-v3 relative overflow-hidden bg-[var(--ink)] text-white ${
        compact ? 'pt-12 pb-10 md:pt-16 md:pb-14' : 'pt-14 pb-14 md:pt-20 md:pb-20'
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(rgba(244,245,240,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(244,245,240,0.05) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 80% 80% at 30% 20%, black, transparent)',
        }}
      />
      <div
        className="pointer-events-none absolute -right-20 -top-28 h-[360px] w-[360px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(30,201,138,0.18), transparent 65%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 right-[18%] hidden h-40 w-40 rounded-[1.6rem] border border-white/[0.07] lg:block"
        aria-hidden="true"
      />

      <div className="relative z-[1] mx-auto min-w-0 max-w-[1180px] px-4 sm:px-6">
        <div className={`page-intro-layout grid grid-cols-1 items-center gap-10 ${art ? 'has-art lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]' : ''}`}>
          <Reveal stagger={80} fade={false} className="min-w-0 max-w-[760px]">
            {eyebrow ? (
              <p className="m-0 mb-5 inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
                <span className="inline-block h-2 w-2 rounded-full bg-[var(--voltage)]" aria-hidden="true" />
                {eyebrow}
              </p>
            ) : null}

            <h1
              className="m-0 mb-5 text-[clamp(2.2rem,5vw,3.8rem)] font-extrabold leading-[1.02] tracking-[-0.04em]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h1>

            {description ? (
              <p className="m-0 max-w-[58ch] text-lg leading-[1.55] text-white/70 sm:text-xl">{description}</p>
            ) : null}

            {highlights.length > 0 ? (
              <ul className="m-0 mt-6 flex list-none flex-wrap gap-2 p-0">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <span className="h-1.5 w-1.5 rounded-[2px] bg-[var(--voltage)]" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}

            {ctaPrimary || ctaSecondary ? (
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                {ctaPrimary && ctaPrimaryHref ? (
                  <Button href={ctaPrimaryHref} variant="pill" className="w-full !h-12 !px-7 sm:w-auto">
                    {ctaPrimary}
                  </Button>
                ) : null}
                {ctaSecondary && ctaSecondaryHref ? (
                  <Button href={ctaSecondaryHref} variant="outline" className="w-full !h-12 !px-6 sm:w-auto">
                    {ctaSecondary}
                  </Button>
                ) : null}
              </div>
            ) : null}
          </Reveal>

          {art ? (
            <Reveal delay={150} fade={false} className="relative min-w-0">
              {art}
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  )
}
