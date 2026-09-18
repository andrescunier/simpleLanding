import { useLang } from '../i18n'
import Button from './ui/Button'
import Reveal from './ui/Reveal'

export default function HomeClosingCta() {
  const { t } = useLang()
  const { closing } = t.home

  return (
    <section className="relative overflow-hidden bg-[var(--ink)] py-20 md:py-28 text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(rgba(244,245,240,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(244,245,240,0.06) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 60% 70% at 50% 50%, black, transparent)',
        }}
      />
      {/* Geometría: círculo, cuadrado y triángulo grandes, muy tenues */}
      <div className="pointer-events-none absolute -left-16 top-1/2 hidden h-72 w-72 -translate-y-1/2 rounded-full bg-[var(--voltage)]/[0.12] lg:block" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-10 top-10 hidden h-56 w-56 rotate-12 rounded-[2rem] border border-white/10 lg:block" aria-hidden="true" />
      <div
        className="pointer-events-none absolute bottom-8 right-[18%] hidden h-0 w-0 border-x-[48px] border-b-[84px] border-x-transparent border-b-white/[0.06] lg:block"
        aria-hidden="true"
      />

      <Reveal stagger={100} className="relative z-[1] mx-auto max-w-[1180px] px-4 text-center sm:px-6">
        <p className="m-0 mb-5 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3.5 py-1.5 text-sm font-medium text-white">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--voltage)]" aria-hidden="true" />
          {closing.chip}
        </p>
        <h2
          className="m-0 mx-auto mb-4 max-w-[18ch] text-[clamp(2rem,4.6vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.04em]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {closing.title}
        </h2>
        <p className="m-0 mx-auto mb-9 max-w-[46ch] text-base leading-relaxed text-white/65 sm:text-lg">
          {closing.body}
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button href="/contacto" variant="pill" className="!h-12 !px-8 !text-base">
            {closing.cta}
          </Button>
          <Button href="/precios" variant="outline" className="!h-12 !px-6">
            {closing.ctaSecondary}
          </Button>
        </div>
        <p className="m-0 mt-6 text-xs text-white/60">{closing.fine}</p>
      </Reveal>
    </section>
  )
}
