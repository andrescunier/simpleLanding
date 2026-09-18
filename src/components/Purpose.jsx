import { motion } from 'framer-motion'
import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import Card from './ui/Card'
import FlowBackdrop from './FlowBackdrop'

export default function Purpose() {
  const { t } = useLang()
  const p = t.purpose

  return (
    <section id="objetivo" className="relative overflow-hidden py-14 md:py-20 bg-surface-dark">
      <FlowBackdrop variant="dark" opacity={0.22} />
      <div className="relative z-[1] max-w-[1080px] mx-auto px-4 sm:px-6 min-w-0">
        <SectionHeader
          dark
          center
          eyebrow={p.eyebrow}
          title={p.h2}
          para={p.para}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
          {p.cards.map((card, i) => (
            <motion.article
              key={card.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
            >
              <Card dark className="p-5 h-full border-t-2 border-t-accent/50">
                <span className="block text-xs font-semibold tracking-[0.14em] text-accent mb-3">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="text-[0.95rem] font-medium text-white mb-2 leading-snug">{card.title}</h3>
                <p className="text-sm text-white/55 leading-relaxed m-0">{card.body}</p>
              </Card>
            </motion.article>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center text-base sm:text-lg text-white/70 leading-relaxed max-w-[720px] mx-auto m-0"
        >
          {p.closingBefore}
          <span className="text-white font-medium">{p.closingHighlight}</span>
          {p.closingAfter}
        </motion.p>
      </div>
    </section>
  )
}
