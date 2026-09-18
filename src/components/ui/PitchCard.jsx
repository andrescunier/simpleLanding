export default function PitchCard({ children, dark = false, className = '' }) {
  return (
    <div
      className={`rounded-2xl border ${
        dark
          ? 'border-white/12 bg-white/[0.05]'
          : 'border-black/[0.07] bg-white shadow-[0_4px_24px_rgba(15,23,42,0.04)]'
      } transition-all duration-300 hover:-translate-y-0.5 ${dark ? 'hover:bg-white/[0.07]' : 'hover:shadow-[0_14px_36px_rgba(15,23,42,0.08)]'} ${className}`}
    >
      {children}
    </div>
  )
}
