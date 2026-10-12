import { motion } from 'framer-motion'
import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import Button from './ui/Button'

export default function Dashboard() {
  const { t, lang } = useLang()

  return (
    <section id="dashboard" className="relative overflow-hidden py-20 md:py-28 bg-white">
      <div className="relative z-[1] max-w-[1080px] mx-auto px-4 sm:px-6 min-w-0">

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
        >
          <SectionHeader
            center
            eyebrow={t.dashboard.eyebrow}
            title={t.dashboard.h2}
            para={t.dashboard.para}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="min-w-0"
        >
          <a href="https://dash.cumar.com.ar/" target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-[20px] border border-[#cedacc] bg-white shadow-[0_24px_70px_-40px_#17392b70]">
            <img src="/fronts/dash.jpg" alt={lang === 'es' ? 'SimpleDash, el tablero con el resumen del negocio' : 'SimpleDash, the business summary board'} className="block w-full h-auto" />
          </a>
          <div className="mt-6 flex justify-center">
            <Button href="https://dash.cumar.com.ar/" variant="secondary">{t.dashboard.cta}</Button>
          </div>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-2 mt-8">
          {t.dashboard.pills.map(f => (
            <span key={f} className="px-3.5 py-1.5 rounded-full border border-black/[0.08] bg-[#f7f8f5] text-[#2b3038] text-xs font-semibold">
              {f}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
