import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'

const ICONS = [
  <svg key="a" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M4 6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-4 3v-3H7a3 3 0 0 1-3-3V6z" /><path d="M8 9h8M8 12h5" strokeLinecap="round" /></svg>,
  <svg key="b" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M8 4v5M16 4v5" strokeLinecap="round" /></svg>,
  <svg key="c" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M12 3v18M3 12h18" strokeLinecap="round" /><circle cx="12" cy="12" r="8" /></svg>,
  <svg key="d" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M12 9v4M12 17h.01" strokeLinecap="round" /><path d="M10.3 3.9L2.6 17.3A2 2 0 0 0 4.3 20.3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" strokeLinejoin="round" /></svg>,
]

export default function Problem() {
  const { t } = useLang()

  return (
    <section id="problema" className="relative overflow-hidden border-b border-black/[0.05] bg-white py-20 md:py-28">
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 lg:gap-16 items-start">
          <div className="lg:sticky lg:top-28">
            <SectionHeader eyebrow={t.problem.eyebrow} title={t.problem.h2} para={t.problem.para} className="!mb-8" />
            <blockquote className="relative m-0 rounded-2xl border border-amber-200 bg-[#fff8ea] p-6 pt-8 text-[1.05rem] leading-[1.65] text-[#0f172a] font-medium">
              <span className="absolute left-5 top-2 font-display text-5xl leading-none text-[#b45309]/40 select-none" aria-hidden>“</span>
              {t.problem.quote}
            </blockquote>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {t.problem.cards.map((p, i) => (
              <div key={p.title} className="rounded-2xl border border-black/[0.07] bg-[#fafbfd] p-6 hover:bg-white hover:shadow-[0_12px_32px_rgba(15,23,42,0.06)] transition-all">
                <span className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-black/[0.06] text-[#0f6cbd]">
                  <span className="h-5 w-5">{ICONS[i % ICONS.length]}</span>
                </span>
                <h3 className="text-[1.05rem] font-semibold text-[#0f172a] mb-1.5 m-0 tracking-[-0.01em]">{p.title}</h3>
                <p className="text-[0.93rem] leading-relaxed text-[#5b6577] m-0">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
