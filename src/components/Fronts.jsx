import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import PitchCard from './ui/PitchCard'
import Button from './ui/Button'
import PreviewScreenshot, { PreviewShell } from './PreviewScreenshot'

const LIVE = {
  dash: 'https://dash.cumar.com.ar/',
  apis: 'https://api.cumar.com.ar/docs',
}

function WhatsAppThread({ thread, badge }) {
  return (
    <PreviewShell label={thread.role} badge={badge} dark>
      <div className="bg-[#0B0E14]">
        <div className="px-4 py-2.5 border-b border-white/10 bg-[#11151c] flex items-center gap-3">
          <div className="flex gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
          </div>
          <span className="flex-1 text-center text-[11px] truncate px-3 py-1 rounded-md bg-white/[0.06] text-white/60">
            WhatsApp · {thread.tab}
          </span>
        </div>
        <div className="px-4 sm:px-8 py-5 sm:py-8 min-h-[220px] sm:min-h-[300px] flex flex-col justify-end gap-3">
          <div className="self-end max-w-[85%] rounded-2xl rounded-br-md bg-[#0a7350] px-4 py-3">
            <p className="text-sm leading-relaxed text-white m-0">{thread.ask}</p>
          </div>
          <div className="self-start max-w-[90%] rounded-2xl rounded-bl-md bg-white/[0.08] border border-white/10 px-4 py-3">
            <p className="text-sm leading-relaxed text-white/90 m-0">{thread.answer}</p>
          </div>
          <p className="text-[11px] text-[#1ec98a]/80 m-0 mt-1">{thread.note}</p>
        </div>
      </div>
    </PreviewShell>
  )
}

export default function Fronts() {
  const { t, lang } = useLang()
  const f = t.fronts
  const flows = f.gallery.filter((g) => g.lane === 'flow')
  const dash = f.gallery.find((g) => g.id === 'dash')
  const [lane, setLane] = useState('flows')
  const [flowIdx, setFlowIdx] = useState(0)
  const [waIdx, setWaIdx] = useState(0)
  const flow = flows[flowIdx] ?? flows[0]
  const thread = f.waThreads[waIdx] ?? f.waThreads[0]

  return (
    <section id="producto" className="relative overflow-hidden border-b border-black/[0.05] bg-white py-20 md:py-28">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <SectionHeader eyebrow={f.eyebrow} title={f.h2} para={f.para} className="mb-8 md:mb-10" />

        <div className="grid grid-cols-3 gap-1.5 mb-4 sm:hidden">
          {f.ops.map((op) => {
            const on = lane === op.id
            return (
              <button
                key={op.id}
                type="button"
                onClick={() => setLane(op.id)}
                aria-pressed={on}
                className={`rounded-full py-2.5 px-1 text-[11px] font-semibold tracking-tight ${
                  on ? 'bg-accent text-white' : 'bg-white text-text-primary border border-black/[0.08]'
                }`}
              >
                {op.tag}
              </button>
            )
          })}
        </div>
        <p className="sm:hidden text-sm leading-relaxed text-text-secondary m-0 mb-5">
          {f.ops.find((op) => op.id === lane)?.body}
        </p>

        <div className="hidden sm:grid grid-cols-3 gap-3 mb-10">
          {f.ops.map((op) => {
            const on = lane === op.id
            return (
              <button
                key={op.id}
                type="button"
                onClick={() => setLane(op.id)}
                aria-pressed={on}
                className={`text-left rounded-2xl border px-5 py-5 transition-all min-h-[132px] ${
                  on
                    ? 'border-[#0a7350]/40 bg-[#e8f7f0] shadow-[0_12px_32px_rgba(30,201,138,0.10)]'
                    : 'border-black/[0.07] bg-[#f7f8f5] hover:bg-white hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)]'
                }`}
              >
                <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] m-0 mb-1.5 ${
                  on ? 'text-[#0a7350]' : 'text-text-muted'
                }`}>
                  {op.tag}
                </p>
                <h3 className="text-lg font-semibold text-text-primary m-0 tracking-tight">{op.title}</h3>
                <p className="text-sm leading-relaxed text-text-secondary m-0 mt-1.5">{op.body}</p>
              </button>
            )
          })}
        </div>

        <div className="mb-12 md:mb-16">
          {lane === 'flows' && (
            <div className="-mx-4 px-4 mb-4 flex gap-2 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {flows.map((g, i) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setFlowIdx(i)}
                  aria-pressed={i === flowIdx}
                  className={`snap-start shrink-0 rounded-full px-3.5 py-2 text-xs font-medium border transition-colors ${
                    i === flowIdx
                      ? 'bg-accent text-white border-transparent'
                      : 'bg-white text-text-primary border-black/[0.08] hover:bg-black/[0.03]'
                  }`}
                >
                  {g.tab}
                </button>
              ))}
            </div>
          )}

          {lane === 'whatsapp' && (
            <div className="-mx-4 px-4 mb-4 flex gap-2 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {f.waThreads.map((w, i) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWaIdx(i)}
                  aria-pressed={i === waIdx}
                  className={`snap-start shrink-0 rounded-full px-3.5 py-2 text-xs font-medium border transition-colors ${
                    i === waIdx
                      ? 'bg-accent text-white border-transparent'
                      : 'bg-white text-text-primary border-black/[0.08] hover:bg-black/[0.03]'
                  }`}
                >
                  {w.tab}
                </button>
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={lane === 'flows' ? flow.id : lane === 'whatsapp' ? thread.id : 'dash'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              {lane === 'whatsapp' && <WhatsAppThread thread={thread} badge={lang === 'es' ? 'Conversación de ejemplo' : 'Sample conversation'} />}
              {lane === 'dash' && dash && (<div className="dashboard-original">
                <PreviewScreenshot
                  src={dash.image}
                  alt={dash.alt}
                  label={dash.tab}
                  badge={f.liveBadge}
                  dark
                  url={dash.url}
                  fullHeight
                  objectPosition="object-top"
                />
              </div>)}
              {lane === 'flows' && (
                <PreviewScreenshot
                  src={flow.image}
                  alt={flow.alt}
                  label={flow.tab}
                  badge={f.liveBadge}
                  dark={flow.dark}
                  url={flow.url}
                  aspect="aspect-[5/4] md:aspect-[16/9]"
                  objectPosition="object-top"
                />
              )}

              <div className="mt-5 sm:mt-6 max-w-[720px]">
                {lane === 'flows' && (
                  <>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0a7350] m-0 mb-1">{flow.kind}</p>
                    <h3 className="text-xl sm:text-2xl font-semibold text-text-primary m-0 tracking-tight">{flow.title}</h3>
                    {flow.metric && (
                      <p className="text-sm font-medium text-[#0a7350] m-0 mt-2 sm:mt-3">{flow.metric}</p>
                    )}
                    <p className="text-sm sm:text-[15px] leading-relaxed text-text-secondary m-0 mt-2">{flow.body}</p>
                  </>
                )}
                {lane === 'dash' && dash && (
                  <>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0a7350] m-0 mb-1">{f.dashKind}</p>
                    <h3 className="text-xl sm:text-2xl font-semibold text-text-primary m-0 tracking-tight">{f.dashTitle}</h3>
                    <p className="text-sm font-medium text-[#0a7350] m-0 mt-2 sm:mt-3">{f.dashMetric}</p>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-text-secondary m-0 mt-2">{f.dashBody}</p>
                    <div className="mt-4">
                      <Button href={LIVE.dash} variant="secondary">
                        {f.openLive} →
                      </Button>
                    </div>
                  </>
                )}
                {lane === 'whatsapp' && (
                  <>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0a7350] m-0 mb-1">{f.waKind}</p>
                    <h3 className="text-xl sm:text-2xl font-semibold text-text-primary m-0 tracking-tight">{f.waTitle}</h3>
                    <p className="text-sm font-medium text-[#0a7350] m-0 mt-2 sm:mt-3">{f.waMetric}</p>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-text-secondary m-0 mt-2">{f.waBody}</p>
                  </>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 mb-10 md:mb-12">
          {f.proof.map((p) => (
            <PitchCard key={p.stat + p.label} className="p-4 sm:p-5">
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0a7350] m-0 tabular-nums">{p.stat}</p>
              <p className="text-xs sm:text-sm font-semibold text-text-primary m-0 mt-1.5 sm:mt-2">{p.label}</p>
              <p className="hidden sm:block text-xs leading-relaxed text-text-secondary m-0 mt-1.5">{p.detail}</p>
            </PitchCard>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
          {f.split.map((s, i) => (
            <PitchCard
              key={s.tag}
              className={`p-5 sm:p-6 ${i === 0 ? 'border-[#d9f5ea]/80' : 'border-amber-200/80'}`}
            >
              <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] mb-2 m-0 ${
                i === 0 ? 'text-[#0a7350]' : 'text-amber-700'
              }`}>
                {s.tag}
              </p>
              <h3 className="text-base sm:text-lg font-semibold text-text-primary m-0 mb-2 tracking-tight">{s.title}</h3>
              <p className="text-sm leading-relaxed text-text-secondary m-0">{s.body}</p>
            </PitchCard>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 mb-10">
          {f.channels.map((c, i) => (
            <PitchCard key={c.tag} className={`p-5 ${i === 2 ? 'border-amber-200/80' : 'border-[#d9f5ea]/60'}`}>
              <p className={`text-[11px] font-semibold uppercase tracking-[0.12em] m-0 mb-2 ${
                i === 2 ? 'text-amber-700' : 'text-[#0a7350]'
              }`}>
                {c.tag}
              </p>
              <h4 className="text-sm sm:text-base font-semibold text-text-primary m-0 mb-1.5 tracking-tight">{c.title}</h4>
              <p className="text-sm leading-relaxed text-text-secondary m-0">{c.body}</p>
            </PitchCard>
          ))}
        </div>

        <p className="text-xs sm:text-sm text-text-secondary m-0">
          {f.apiLine}{' '}
          <a href={f.swaggerHref} className="text-[#0a7350] font-medium no-underline hover:underline">
            {f.swaggerCta} →
          </a>
        </p>
      </div>
    </section>
  )
}
