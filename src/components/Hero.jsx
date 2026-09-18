import { useLang } from '../i18n'
import Button from './ui/Button'
import Reveal from './ui/Reveal'
import HeroCircuit from './HeroCircuit'

export default function Hero() {
  const { t } = useLang()
  const h = t.hero

  return (
    <section className="relative overflow-hidden bg-[var(--ink)] text-white pt-14 sm:pt-16 md:pt-20 pb-12 md:pb-20">
      {/* Geometría estructural ● ■ ▲ — no glow */}
      <div
        className="pointer-events-none absolute -left-20 top-16 hidden h-64 w-64 rounded-full border border-white/[0.07] lg:block"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-[6%] top-[12%] hidden h-28 w-28 rotate-6 rounded-[1.1rem] border border-white/[0.1] lg:block"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-10 left-[42%] hidden h-0 w-0 border-x-[36px] border-b-[62px] border-x-transparent border-b-white/[0.06] lg:block"
        aria-hidden="true"
      />

      <div className="relative z-[1] mx-auto max-w-[1180px] min-w-0 px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8">
          <Reveal stagger={80} fade={false} className="min-w-0">
            <p className="m-0 mb-5 inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--voltage)]" aria-hidden="true" />
              <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-white" aria-hidden="true" />
              <span
                className="inline-block h-0 w-0 border-x-[5px] border-b-[9px] border-x-transparent border-b-white/70"
                aria-hidden="true"
              />
              {h.kicker}
            </p>

            <h1
              className="m-0 mb-5 text-[clamp(2.4rem,5.6vw,4.2rem)] font-extrabold leading-[0.98] tracking-[-0.04em]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span className="block">
                <span className="text-[var(--voltage)]">{h.h1AgentsWord}</span>
                {h.h1ARest}
              </span>
              <span className="block">
                <span className="relative inline-block">
                  {h.h1ApisWord}
                  <span
                    className="absolute -bottom-1 left-0 h-[5px] w-full rounded-[2px] bg-white/90"
                    aria-hidden="true"
                  />
                </span>
                {h.h1BRest}
              </span>
              <span className="block text-white/50">{h.h1C}</span>
            </h1>

            <p className="m-0 mb-6 max-w-[42ch] text-base leading-[1.55] text-white/68 sm:text-lg">
              {h.body}
            </p>

            <p className="m-0 mb-7 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-sm font-medium text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--voltage)]" aria-hidden="true" />
              {h.priceChip}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button href="/contacto" variant="pill" className="w-full !h-12 !px-7 !text-base sm:w-auto">
                {h.ctaPrimary}
              </Button>
              <Button href="/staff" variant="outline" className="w-full !h-12 !px-6 sm:w-auto">
                {h.ctaSecondary}
              </Button>
            </div>
          </Reveal>

          {/* Circuito solo desktop: en mobile alarga el fold sin pagar */}
          <Reveal delay={160} fade={false} className="relative hidden min-w-0 lg:block">
            <HeroCircuit />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
