import { motion } from 'framer-motion'
import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import FlowBackdrop from './FlowBackdrop'

const ease = [0.16, 1, 0.3, 1]

export default function Difference() {
  const { t } = useLang()
  const d = t.difference

  return (
    <section id="diferencia" className="relative overflow-hidden py-14 md:py-20 bg-surface-light">
      <FlowBackdrop variant="light" opacity={0.1} />
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 70% 45% at 15% 20%, rgba(30,201,138,0.06), transparent 55%), radial-gradient(ellipse 50% 40% at 90% 80%, rgba(15,20,25,0.04), transparent 50%)',
        }}
      />

      <div className="relative z-[1] max-w-[1080px] mx-auto px-4 sm:px-6 min-w-0">
        <SectionHeader
          eyebrow={d.eyebrow}
          title={d.h2Before}
          titleHighlight={d.h2Highlight}
          titleAfter={d.h2After}
          para={d.para}
          className="max-w-[640px] mb-12"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10 mb-14">
          {d.pillars.map((p, i) => (
            <motion.div
              key={p.num}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: i * 0.08, ease }}
              className="relative min-w-0 pl-4 border-l border-accent/35"
            >
              <span className="block text-xs font-semibold tracking-[0.14em] text-accent mb-3">
                {p.num}
              </span>
              <h3 className="text-lg font-semibold tracking-tight text-text-primary m-0 mb-2">
                {p.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed m-0">{p.body}</p>
            </motion.div>
          ))}
        </div>

        <div className="pt-8 border-t border-border">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-text-muted mb-5 m-0">
            {d.complementsLabel}
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 m-0 p-0 list-none">
            {d.complements.map((c, i) => {
              const isSimple = i === d.complements.length - 1
              return (
                <li
                  key={c.name}
                  className={`min-w-0 px-4 py-3 rounded-lg border ${
                    isSimple
                      ? 'border-accent/40 bg-accent/[0.04]'
                      : 'border-border bg-white/60'
                  }`}
                >
                  <span
                    className={`block text-sm font-semibold tracking-tight ${
                      isSimple ? 'text-accent' : 'text-text-primary'
                    }`}
                  >
                    {c.name}
                  </span>
                  <span className="block text-xs text-text-muted mt-1 leading-snug">{c.role}</span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
