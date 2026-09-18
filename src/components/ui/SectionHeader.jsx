import Eyebrow from './Eyebrow'

export default function SectionHeader({
  eyebrow,
  title,
  titleHighlight,
  titleAfter,
  para,
  dark = false,
  center = false,
  className = '',
}) {
  return (
    <div className={`${center ? 'max-w-[760px] mx-auto text-center' : 'max-w-[760px]'} mb-10 sm:mb-12 min-w-0 ${className}`}>
      {eyebrow && <Eyebrow dark={dark} className="!mb-4">{eyebrow}</Eyebrow>}
      <h2 className={`section-title mb-4 ${dark ? 'text-white' : 'text-text-primary'}`}>
        {title}
        {titleHighlight && (
          <span className={dark ? 'headline-gradient' : 'text-accent'}>{titleHighlight}</span>
        )}
        {titleAfter}
      </h2>
      {para && (
        <p className={`section-para m-0 ${dark ? 'text-white/62' : 'text-text-secondary'}`}>
          {para}
        </p>
      )}
    </div>
  )
}
