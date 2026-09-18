import Button from './ui/Button'

export default function PageIntro({
  eyebrow,
  title,
  description,
  highlights = [],
  ctaPrimary,
  ctaPrimaryHref,
  ctaSecondary,
  ctaSecondaryHref,
}) {
  return (
    <section className="relative overflow-hidden bg-[#fafbfd] pt-24 pb-14 md:pt-32 md:pb-20 border-b border-black/[0.05]">
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(15,108,189,0.10),transparent_65%)]"
        aria-hidden
      />
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 min-w-0">
        <div className="max-w-[800px]">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#94a3b8] mb-4 m-0">
              {eyebrow}
            </p>
          )}

          <h1 className="text-[clamp(2.2rem,5.2vw,3.9rem)] font-semibold leading-[1.02] tracking-[-0.05em] text-[#0f172a] m-0 mb-6">
            {title}
          </h1>

          {description && (
            <p className="text-lg sm:text-xl leading-[1.6] text-[#475569] m-0 max-w-[58ch]">
              {description}
            </p>
          )}

          {highlights.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-7">
              {highlights.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#334155]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0f6cbd]" aria-hidden />
                  {item}
                </span>
              ))}
            </div>
          )}

          {(ctaPrimary || ctaSecondary) && (
            <div className="flex flex-col sm:flex-row gap-3 mt-9">
              {ctaPrimary && ctaPrimaryHref && (
                <Button href={ctaPrimaryHref} variant="pill" className="w-full sm:w-auto !h-12 !px-7">
                  {ctaPrimary}
                </Button>
              )}
              {ctaSecondary && ctaSecondaryHref && (
                <Button href={ctaSecondaryHref} variant="secondary" className="w-full sm:w-auto !h-12 !px-6">
                  {ctaSecondary}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
