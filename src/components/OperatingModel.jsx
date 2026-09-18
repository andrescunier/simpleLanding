import { useLang } from '../i18n'
import Button from './ui/Button'
import PitchBackdrop from './PitchBackdrop'
import PitchCard from './ui/PitchCard'

export default function OperatingModel() {
  const { lang } = useLang()
  const isEs = lang === 'es'

  const taylorItems = isEs
    ? ['Estandariza procesos repetibles', 'Mide tiempos, costo y error', 'Convierte know-how en sistema']
    : ['Standardize repeatable processes', 'Measure time, cost, and error', 'Turn know-how into system logic']

  const maslowItems = isEs
    ? ['Protege foco y energía del equipo', 'Escala con menos carga operativa', 'Sostiene decisiones humanas de alto valor']
    : ['Protect team focus and energy', 'Scale with less operational load', 'Enable high-value human decisions']

  return (
    <section className="relative overflow-hidden bg-[var(--ink)] py-16 md:py-20 border-b border-white/10">
      <PitchBackdrop />
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="max-w-[860px] mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60 m-0 mb-3">
            {isEs ? 'Modelo operativo Simple' : 'Simple operating model'}
          </p>
          <h2 className="text-[clamp(1.75rem,3.4vw,2.8rem)] leading-[1.08] tracking-[-0.04em] text-white m-0 mb-4">
            {isEs ? 'Taylor para el trabajo. Maslow para las personas.' : 'Taylor for work. Maslow for people.'}
          </h2>
          <p className="text-white/65 text-[1.03rem] leading-[1.72] m-0 max-w-[64ch]">
            {isEs
              ? 'Simple usa IA para ayudarte a llevar el negocio todos los dias. La operacion repetitiva se absorbe con metodo; tu equipo se dedica al trabajo de valor agregado.'
              : 'Simple uses AI to run the daily base of SME operations. Repeatable work is absorbed with method; human work is elevated to judgment, relationship, and decision-making.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
          <PitchCard dark className="rounded-2xl p-6 sm:p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1ec98a] m-0 mb-2">
              {isEs ? 'Taylor' : 'Taylor'}
            </p>
            <h3 className="text-white text-xl tracking-[-0.02em] mb-4 m-0">
              {isEs ? 'Disciplina operativa para absorber fricción' : 'Operational discipline to absorb friction'}
            </h3>
            <ul className="m-0 p-0 list-none space-y-2.5">
              {taylorItems.map((item) => (
                <li key={item} className="text-sm text-white/70 leading-relaxed flex items-start gap-2.5">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1ec98a] shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </PitchCard>

          <PitchCard dark className="rounded-2xl p-6 sm:p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300 m-0 mb-2">
              {isEs ? 'Maslow' : 'Maslow'}
            </p>
            <h3 className="text-white text-xl tracking-[-0.02em] mb-4 m-0">
              {isEs ? 'Energía humana en lo que sí genera valor' : 'Human energy for what truly generates value'}
            </h3>
            <ul className="m-0 p-0 list-none space-y-2.5">
              {maslowItems.map((item) => (
                <li key={item} className="text-sm text-white/70 leading-relaxed flex items-start gap-2.5">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </PitchCard>
        </div>

        <div className="mt-8">
          <Button href="/contacto" variant="pill">
            {isEs ? 'Quiero aplicar este modelo en mi PYME' : 'Apply this model to my SME'}
          </Button>
        </div>
      </div>
    </section>
  )
}
