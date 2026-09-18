export default function Eyebrow({ children, dark = false, className = '' }) {
  return (
    <p
      className={`text-[11px] font-semibold uppercase tracking-[0.16em] mb-3 ${
        dark ? 'text-[var(--voltage)]/80' : 'text-[#5b6370]'
      } ${className}`}
    >
      {children}
    </p>
  )
}
