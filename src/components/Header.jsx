import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'
import Button from './ui/Button'
import BrandLogo from './BrandLogo'

function LangToggle() {
  const { lang, setLang, t } = useLang()
  const options = [
    { id: 'es', label: t.header.langEs },
    { id: 'en', label: t.header.langEn },
  ]

  return (
    <div
      role="group"
      aria-label={t.header.langAria}
      className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.04] p-0.5 shrink-0"
    >
      {options.map((opt) => {
        const on = lang === opt.id
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setLang(opt.id)}
            aria-pressed={on}
            aria-label={opt.id === 'es' ? 'Español' : 'English'}
            className={`min-w-9 h-8 px-2.5 rounded-full text-[11px] font-semibold tracking-[0.06em] transition-colors ${
              on ? 'bg-[var(--voltage)] text-[#10131a]' : 'text-white/55 hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const menuButton = useRef(null)
  const { t } = useLang()
  const path = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') || '/' : '/'

  useEffect(() => {
    if (!open) return
    const onKeyDown = event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      menuButton.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const isActive = (route) => {
    if (route === '/casos') return path === '/casos' || path.startsWith('/casos/')
    if (route === '/staff') return path === '/staff' || path.startsWith('/actor/')
    return path === route
  }

  return (
    <header className="sticky top-0 z-50 bg-[#10131a]/92 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="h-16 flex items-center gap-3 lg:gap-8">
        <a href="/" className="flex items-center flex-shrink-0 min-w-0 no-underline">
          <BrandLogo size="md" dark />
        </a>

        <nav className="hidden lg:flex flex-1 justify-center gap-1" aria-label="Principal">
          {t.header.nav.map((l) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? 'page' : undefined}
              {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className={`h-9 px-3 inline-flex items-center text-[0.875rem] font-medium rounded-full transition-colors whitespace-nowrap ${
                isActive(l.href)
                  ? 'text-[#10131a] bg-[var(--voltage)]'
                  : 'text-white/65 hover:text-white hover:bg-white/8'
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3 ml-auto">
          <LangToggle />
          <Button href="/contacto" size="sm">{t.header.cta}</Button>
        </div>

        <div className="lg:hidden ml-auto flex items-center gap-2">
          <LangToggle />
          <button
            type="button"
            ref={menuButton}
            className="w-10 h-10 flex flex-col justify-center items-center gap-[5px] rounded-full border border-white/20 hover:bg-white/10 transition-colors"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={t.header.menu}
          >
            <span className={`block h-px w-4 bg-white origin-center transition-transform duration-200 ${open ? 'rotate-45 translate-y-[6px]' : ''}`} />
            <span className={`block h-px w-4 bg-white transition-opacity duration-200 ${open ? 'opacity-0' : ''}`} />
            <span className={`block h-px w-4 bg-white origin-center transition-transform duration-200 ${open ? '-rotate-45 -translate-y-[6px]' : ''}`} />
          </button>
        </div>
      </div>
      </div>

      {open && (
        <div id="mobile-navigation" className="lg:hidden border-t border-white/10 bg-[#161a22]/95 px-4 py-3 flex flex-col gap-1">
          {t.header.nav.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(l.href) ? 'page' : undefined}
              {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="h-11 px-3 flex items-center text-[0.9375rem] text-white/70 hover:text-white rounded-xl hover:bg-white/10"
            >
              {l.label}
            </a>
          ))}
          <div className="px-3 py-3">
            <Button href="/contacto" variant="pill" className="w-full" onClick={() => setOpen(false)}>
              {t.header.cta}
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}
