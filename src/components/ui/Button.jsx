const VARIANTS = {
  primary: 'text-[#10131a] border border-transparent bg-[var(--voltage)] hover:bg-[var(--voltage-deep)] hover:text-white shadow-[0_6px_18px_rgba(30,201,138,0.18)]',
  secondary: 'text-[var(--ink)] bg-white border border-[var(--ink)]/12 hover:bg-[var(--ink)]/[0.03] shadow-[0_4px_12px_rgba(16,19,26,0.05)]',
  ghost: 'text-text-secondary hover:text-text-primary border border-transparent',
  dark: 'text-white bg-white/10 border border-white/20 hover:bg-white/16 shadow-[0_6px_16px_rgba(4,10,18,0.2)]',
  outline: 'text-white/85 bg-transparent border border-white/25 hover:bg-white/[0.1] hover:text-white',
  pill: 'text-[#10131a] border border-transparent bg-[var(--voltage)] hover:bg-[var(--voltage-deep)] hover:text-white shadow-[0_6px_18px_rgba(30,201,138,0.18)]',
}

function ArrowIcon({ size = 'md' }) {
  const box = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8'
  const icon = size === 'sm' ? 12 : 14
  return (
    <span className={`${box} rounded-full bg-[#10131a] flex items-center justify-center shrink-0`} aria-hidden="true">
      <svg width={icon} height={icon} viewBox="0 0 14 14" fill="none">
        <path d="M3 7h8M8 4l3 3-3 3" stroke="#1ec98a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

export default function Button({
  variant = 'primary',
  size = 'md',
  href,
  children,
  className = '',
  type = 'button',
  arrow = false,
  ...props
}) {
  const showArrow = arrow || variant === 'pill'
  const tone = VARIANTS[variant] ? variant : 'primary'
  const tall = size === 'sm'
  const pad = showArrow
    ? (tall ? 'pl-3.5 pr-1 gap-2' : 'pl-5 pr-1.5 gap-3')
    : (tall ? 'px-4' : 'px-5')
  const height = tall ? 'min-h-9 py-2 text-[13px]' : 'min-h-11 py-2 text-sm'

  const cls = [
    'inline-flex max-w-full items-center justify-center font-semibold rounded-full transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--voltage)]/45',
    height,
    pad,
    VARIANTS[tone],
    className,
  ].join(' ')

  const content = (
    <>
      <span className="min-w-0 whitespace-normal break-words leading-normal">{children}</span>
      {showArrow && <ArrowIcon size={size} />}
    </>
  )

  if (href) {
    const external = href.startsWith('http')
    return (
      <a
        href={href}
        className={cls}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...props}
      >
        {content}
      </a>
    )
  }
  return <button type={type} className={cls} {...props}>{content}</button>
}
