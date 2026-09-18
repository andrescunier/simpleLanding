import { useLang } from '../i18n'
import BrandLogo from './BrandLogo'

export default function Footer() {
  const { t } = useLang()
  const f = t.footer
  const modules = t.home?.proof?.modules || []

  const linkCls = 'text-sm text-white/65 no-underline hover:text-white transition-colors'

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#0b0e14] text-white">
      <div className="relative z-[1] mx-auto grid max-w-[1180px] min-w-0 grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 md:py-16">
        <div className="min-w-0 md:col-span-5">
          <BrandLogo size="sm" dark />
          <p className="m-0 mt-4 max-w-[420px] text-sm leading-relaxed text-white/60">{f.about || f.tagline}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {modules.map((m) => (
              <span
                key={m}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-medium text-white/60"
              >
                <span className="inline-block h-1.5 w-1.5 rounded-[1px] bg-[var(--voltage)]" aria-hidden="true" />
                {m}
              </span>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 md:col-start-7">
          <p className="m-0 mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">{f.navTitle}</p>
          <ul className="m-0 list-none space-y-2 p-0">
            {(f.nav || []).map((item) => (
              <li key={item.href}>
                <a href={item.href} className={linkCls}>{item.label}</a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="m-0 mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">{f.docsTitle}</p>
          <ul className="m-0 list-none space-y-2 p-0">
            {(f.docs || []).map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className={linkCls}
                  {...(item.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="m-0 mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">{f.contactTitle}</p>
          <ul className="m-0 list-none space-y-2 p-0">
            <li><a href="/contacto" className={linkCls}>{f.contactMeeting}</a></li>
            <li><a href="https://api.cumar.com.ar/docs" target="_blank" rel="noopener noreferrer" className={linkCls}>API</a></li>
            <li><span className="text-sm text-white/60">{f.legal}</span></li>
          </ul>
        </div>
      </div>

      <div className="relative z-[1] border-t border-white/10">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="m-0 text-xs text-white/60">Simple Intelligent Innovation Â· {new Date().getFullYear()}</p>
          <nav aria-label={f.legalNav || 'Legal'} className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a href="/privacidad" className="text-xs text-white/60 no-underline hover:text-white">{f.privacy}</a>
            <a href="/terminos" className="text-xs text-white/60 no-underline hover:text-white">{f.terms}</a>
          </nav>
        </div>
      </div>
    </footer>
  )
}
