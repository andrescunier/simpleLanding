import { useLang } from '../i18n'
import Reveal from './ui/Reveal'

/**
 * Prueba honesta: nÃºmeros propios verificables (mÃ³dulos, agentes, canales, precio).
 * Sin logos de clientes ni porcentajes sin fuente. Testimonio: componente listo, apagado hasta tener uno real.
 */
export default function HomeProof() {
  const { t } = useLang()
  const proof = t.home.proof
  const agents = t.actors.list.length
  const channels = t.home.channels.items.length

  const stats = proof.stats.map((s) => ({
    ...s,
    value: s.value.replace('{agents}', String(agents)).replace('{channels}', String(channels)).replace('{modules}', String(proof.modules.length)),
  }))

  return (
    <section className="border-b border-[var(--ink)]/8 bg-white py-12 md:py-14">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <Reveal stagger={100} className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="min-w-0">
              <p
                className="m-0 text-[1.75rem] font-semibold leading-none tracking-[-0.04em] text-[var(--ink)] md:text-[2.1rem]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {s.value}
              </p>
              <p className="m-0 mt-2 text-sm leading-snug text-[#5b6370]">{s.label}</p>
            </div>
          ))}
        </Reveal>

        <Reveal delay={150} className="mt-10 flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
          <p className="m-0 shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5b6370]">{proof.modulesLabel}</p>
          <ul className="m-0 flex flex-wrap gap-2 p-0 list-none">
            {proof.modules.map((m) => (
              <li
                key={m}
                className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-[var(--paper)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
              >
                <span className="inline-block h-2 w-2 rounded-[2px] bg-[var(--ink)]" aria-hidden="true" />
                {m}
              </li>
            ))}
          </ul>
        </Reveal>

        {proof.note ? <p className="m-0 mt-5 text-xs text-[#6f7680]">{proof.note}</p> : null}

        {proof.testimonial?.enabled && proof.testimonial.quote ? (
          <Reveal delay={200} className="mt-10 rounded-[1.4rem] border border-black/[0.06] bg-[var(--paper)] p-6 sm:p-8">
            <p className="m-0 text-lg leading-relaxed text-[var(--ink)] sm:text-xl" style={{ fontFamily: 'var(--font-display)' }}>
              â€œ{proof.testimonial.quote}â€
            </p>
            <p className="m-0 mt-4 text-sm text-[#4b5563]">
              <span className="font-semibold text-[var(--ink)]">{proof.testimonial.name}</span>
              {proof.testimonial.role ? ` Â· ${proof.testimonial.role}` : ''}
            </p>
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}
