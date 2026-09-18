import { useLang } from '../i18n'

const SIZES = {
  sm: { wrap: 'gap-2', icon: 'h-6 w-6', text: 'text-lg' },
  md: { wrap: 'gap-2.5', icon: 'h-7 w-7 sm:h-8 sm:w-8', text: 'text-xl sm:text-[1.35rem]' },
  lg: { wrap: 'gap-3', icon: 'h-10 w-10', text: 'text-3xl' },
}

/**
 * Marca Simple — dos primitivas: cuadrado (sistemas / APIs) + círculo (agente).
 * Sin contenedor: el signo vive sobre cualquier fondo.
 */
export function LogoMark({ className = '', dark = false }) {
  const square = dark ? '#f4f5f0' : '#10131a'
  const dot = '#1ec98a'
  return (
    <span className={`${className} relative inline-flex shrink-0`} aria-hidden="true">
      <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
        <rect x="4" y="12" width="40" height="40" rx="6" fill={square} />
        <circle cx="44" cy="32" r="16" fill={dot} />
        <path d="M28 32a16 16 0 0 1 16-16v32a16 16 0 0 1-16-16z" fill="#0f9f6c" />
      </svg>
    </span>
  )
}

export default function BrandLogo({ className = '', size = 'md', wordmark = true, dark = false }) {
  useLang()
  const s = SIZES[size]

  return (
    <span className={`inline-flex items-center min-w-0 ${s.wrap} ${className}`}>
      <LogoMark className={s.icon} dark={dark} />
      {wordmark && (
        <span
          className={`${s.text} block font-bold leading-none tracking-[-0.045em] ${
            dark ? 'text-white' : 'text-[#10131a]'
          }`}
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          simple
        </span>
      )}
    </span>
  )
}
