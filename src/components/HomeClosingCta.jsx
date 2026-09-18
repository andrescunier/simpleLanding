import { useLang } from '../i18n'
import Button from './ui/Button'
import Reveal from './ui/Reveal'

export default function HomeClosingCta() {
  const { t } = useLang()
  const { closing } = t.home

  return (
    <section className="relative overflow-hidden bg-[var(--ink)] py-16 md:py-20 text-white">
      {/* ● ■ ▲ estructurales, sin blur */}
      <div
        className="pointer-events-none absolute -left-10 top-1/2 hidden h-56 w-56 -translate-y-1/2 rounded-full border border-[var(--voltage)]/25 lg:block"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-6 top-8 hidden h-40 w-40 rotate-12 rounded-[1.4rem] border border-white/12 lg:block"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-10 right-[22%] hidden h-0 w-0 border-x-[40px] border-b-[70px] border-x-transparent border-b-[var(--voltage)]/20 lg:block"
        aria-hidden="true"
      />

      <Reveal stagger={90} className="relative z-[1] mx-auto max-w-[1180px] px-4 text-center sm:px-6">
        <p className="m-0 mb-5 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-sm font-medium text-white">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--voltage)]" aria-hidden="true" />
          {closing.chip}
        </p>
        <h2
          className="m-0 mx-auto mb-4 max-w-[18ch] text-[clamp(1.9rem,4.2vw,3rem)] font-semibold leading-[1.02] tracking-[-0.04em]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {closing.title}
        </h2>
        <p className="m-0 mx-auto mb-8 max-w-[44ch] text-base leading-relaxed text-white/65 sm:text-lg">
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
        <p className="m-0 mt-5 text-xs text-white/55">{closing.fine}</p>
      </Reveal>
    </section>
  )
}
