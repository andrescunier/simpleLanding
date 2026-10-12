import { useLang } from '../i18n'
import { legal } from '../legal/content'

export default function LegalPage({ kind }) {
  const { lang } = useLang()
  const pack = legal[lang] || legal.es
  const doc = pack[kind]

  if (!doc) return null

  return (
    <article className="relative overflow-hidden bg-[#f7f8f5] pt-24 pb-20 md:pt-32 md:pb-28">
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(30,201,138,0.10),transparent_65%)]"
        aria-hidden
      />
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-12 lg:gap-16">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f7680] m-0 mb-3">
            {doc.eyebrow}
          </p>
          <nav aria-label={doc.title} className="hidden lg:block">
            <ul className="m-0 p-0 list-none space-y-2">
              {doc.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-[13px] leading-snug text-[#5b6370] hover:text-[#0a7350]"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <details className="legal-mobile-toc lg:hidden"><summary>{lang === 'es' ? 'En esta página' : 'On this page'}</summary>
            <nav aria-label={lang === 'es' ? 'Índice del documento' : 'Document contents'}>{doc.sections.map(section => <a key={section.id} href={`#${section.id}`}>{section.title}</a>)}</nav>
          </details>
        </aside>

        <div className="min-w-0 max-w-[46rem]">
          <h1 className="text-[clamp(2.1rem,4.6vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-[#10131a] m-0 mb-4">
            {doc.title}
          </h1>
          <p className="text-sm font-medium text-[#0a7350] m-0 mb-6">{doc.updated}</p>
          <p className="text-lg leading-[1.65] text-[#4b5563] m-0 mb-8">{doc.intro}</p>
          <p className="text-sm text-[#5b6370] m-0 mb-12">
            <a href={doc.otherHref} className="text-[#0a7350] hover:underline">
              {doc.otherLabel}
            </a>
            {' · '}
            <a href="/contacto" className="text-[#0a7350] hover:underline">
              {lang === 'es' ? 'Contacto' : 'Contact'}
            </a>
          </p>

          {doc.sections.map((section) => (
            <section key={section.id} id={section.id} className="mb-10 scroll-mt-28">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#10131a] m-0 mb-3">
                {section.title}
              </h2>
              {(section.paragraphs || []).map((p, i) => (
                <p key={`${section.id}-p-${i}`} className="text-[15px] leading-[1.7] text-[#2b3038] m-0 mb-3">
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-2 mb-3 pl-5 space-y-2 text-[15px] leading-[1.65] text-[#2b3038]">
                  {section.bullets.map((item, i) => (
                    <li key={`${section.id}-b-${i}`}>{item}</li>
                  ))}
                </ul>
              )}
              {section.after && (
                <p className="text-[15px] leading-[1.7] text-[#2b3038] m-0 mt-3">{section.after}</p>
              )}
            </section>
          ))}

          <p className="text-xs leading-relaxed text-[#6f7680] m-0 pt-6 border-t border-black/[0.06]">
            {lang === 'es'
              ? 'Este texto es la política / contrato de adhesión vigente de Simple. No reemplaza el asesoramiento de un profesional independiente para tu empresa. Los derechos irrenunciables de la ley argentina prevalecen sobre cualquier cláusula en contrario.'
              : 'This text is Simple’s current policy / standard agreement. It does not replace independent advice for your company. Non-waivable rights under Argentine law prevail over any conflicting clause.'}
          </p>
        </div>
      </div>
    </article>
  )
}
