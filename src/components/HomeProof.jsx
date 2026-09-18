import { useLang } from '../i18n'
import Reveal from './ui/Reveal'

/**
 * Barra de prueba honesta: números propios verificables + marquee de módulos en producción.
 * Sin logos de clientes ni porcentajes sin fuente. Testimonio: listo, apagado hasta tener uno real.
 */
export default function HomeProof() {
  const { t } = useLang()
  const proof = t.home.proof
  const agents = t.actors.list.length
  const channels = t.home.channels.items.length

  const stats = proof.stats.map((s) => ({
    ...s,
    value: s.value
      .replace('{agents}', String(agents))
      .replace('{channels}', String(channels))
      .replace('{modules}', String(proof.modules.length)),
  }))

  // Duplicado para el loop continuo del marquee
  const track = [...proof.modules, ...proof.modules]

  return (
    <section className="border-b border-black/[0.06] bg-[var(--paper)]">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <Reveal
          stagger={80}
          className="grid grid-cols-2 gap-x-6 gap-y-6 py-8 md:grid-cols-4 md:gap-x-0 md:divide-x md:divide-black/[0.08] md:py-7"
        >
          {stats.map((s) => (
            <div key={s.label} className="min-w-0 md:px-7 md:first:pl-0 md:last:pr-0">
              <p
                className="m-0 text-[1.65rem] font-semibold leading-none tracking-[-0.04em] text-[var(--ink)] md:text-[1.9rem]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {s.value}
              </p>
              <p className="m-0 mt-1.5 text-[13px] leading-snug text-[#5b6370]">{s.label}</p>
            </div>
          ))}
        </Reveal>
      </div>

      {/* Marquee de módulos */}
      <div className="border-t border-black/[0.06]">
        <div className="mx-auto flex max-w-[1180px] items-center gap-5 px-4 py-3.5 sm:px-6">
          <p className="m-0 hidden shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5b6370] sm:block">
            {proof.modulesLabel}
          </p>
          <div className="marquee relative min-w-0 flex-1" aria-label={proof.modulesLabel}>
            <ul className="marquee-track m-0 flex w-max list-none gap-2 p-0">
              {track.map((m, i) => (
                <li
                  key={`${m}-${i}`}
                  aria-hidden={i >= proof.modules.length ? 'true' : undefined}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
                >
                  <span className="inline-block h-2 w-2 rounded-[2px] bg-[var(--ink)]" aria-hidden="true" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {proof.testimonial?.enabled && proof.testimonial.quote ? (
        <div className="mx-auto max-w-[1180px] px-4 pb-10 sm:px-6">
          <Reveal delay={200} className="rounded-[1.4rem] border border-black/[0.06] bg-white p-6 sm:p-8">
            <p className="m-0 text-lg leading-relaxed text-[var(--ink)] sm:text-xl" style={{ fontFamily: 'var(--font-display)' }}>
              “{proof.testimonial.quote}”
            </p>
            <p className="m-0 mt-4 text-sm text-[#4b5563]">
              <span className="font-semibold text-[var(--ink)]">{proof.testimonial.name}</span>
              {proof.testimonial.role ? ` · ${proof.testimonial.role}` : ''}
            </p>
          </Reveal>
        </div>
      ) : null}
    </section>
  )
}
