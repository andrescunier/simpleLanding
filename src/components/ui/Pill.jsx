export default function Pill({
  children,
  active = false,
  onClick,
  className = '',
  type = 'button',
}) {
  const cls = `inline-flex items-center justify-center px-5 py-2.5 rounded-full text-sm font-medium border transition-colors ${
    active
      ? 'bg-accent text-white border-transparent'
      : 'bg-white text-text-primary border-black/[0.08] hover:bg-black/[0.03]'
  } ${onClick ? 'cursor-pointer' : ''} ${className}`

  if (onClick) {
    return (
      <button type={type} onClick={onClick} className={cls}>
        {children}
      </button>
    )
  }

  return <span className={cls}>{children}</span>
}
