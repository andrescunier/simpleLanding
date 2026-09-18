import { useState } from 'react'
import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import Button from './ui/Button'

export default function Contact() {
  const { t } = useLang()
  const [form, setForm] = useState({ name: '', email: '', company: '', challenge: '' })
  const [success, setSuccess] = useState('')

  const update = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    const text = [
      'Nueva consulta desde simple.cumar.com.ar',
      `Nombre: ${form.name}`,
      `Email: ${form.email}`,
      `Empresa: ${form.company || '-'}`,
      `Desafío: ${form.challenge}`,
    ].join('\n')
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ number: '5491170303709', text }),
      })
    } catch (_) { /* silenciar errores de red */ }
    setSuccess(t.contact.success(form.name))
  }

  const inputCls = 'h-12 px-4 w-full rounded-xl border border-black/[0.1] bg-white text-[#0f172a] text-sm placeholder:text-[#94a3b8] focus:outline-none focus:border-[#0f6cbd] focus:ring-4 focus:ring-[#0f6cbd]/10 transition-shadow'
  const labelCls = 'grid gap-1.5 text-sm font-semibold text-[#334155]'

  return (
    <section id="contacto" className="relative overflow-hidden bg-[#fafbfd] pt-28 pb-20 md:pt-36 md:pb-28">
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(15,108,189,0.10),transparent_65%)]"
        aria-hidden
      />
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] gap-10 lg:gap-20 items-start min-w-0">
        <div>
          <SectionHeader
            eyebrow={t.contact.eyebrow}
            title={t.contact.h2}
            para={t.contact.para}
            className="mb-8"
          />
          <ul className="grid gap-3 m-0 p-0 list-none">
            {t.contact.trust.map((item) => (
              <li key={item} className="flex items-start gap-3.5 rounded-2xl border border-black/[0.07] bg-white px-5 py-4 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#eef4ff] text-[#0f6cbd]" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                    <path d="M3 7.5l2.5 2.5L11 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <p className="text-[0.95rem] text-[#0f172a] m-0 leading-snug font-medium">{item}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[1.4rem] border border-black/[0.07] bg-white p-6 sm:p-9 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.22)]">
          {success ? (
            <p className="text-base text-[#0f172a] font-medium leading-relaxed m-0">{success}</p>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-4">
              <label className={labelCls}>
                {t.contact.nameLabel}
                <input required type="text" placeholder={t.contact.namePlaceholder} value={form.name} onChange={update('name')} className={inputCls} />
              </label>
              <label className={labelCls}>
                {t.contact.emailLabel}
                <input required type="email" placeholder={t.contact.emailPlaceholder} value={form.email} onChange={update('email')} className={inputCls} />
              </label>
              <label className={labelCls}>
                {t.contact.companyLabel}
                <input type="text" placeholder={t.contact.companyPlaceholder} value={form.company} onChange={update('company')} className={inputCls} />
              </label>
              <label className={labelCls}>
                {t.contact.challengeLabel}
                <select
                  required
                  value={form.challenge}
                  onChange={update('challenge')}
                  className={inputCls}
                >
                  <option value="" disabled>{t.contact.challengePlaceholder}</option>
                  {t.contact.options.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>
              <Button type="submit" variant="pill" className="w-full mt-1 !h-12">{t.contact.submit}</Button>
              <p className="text-xs text-[#94a3b8] m-0">
                {t.contact.smallPrint}{' '}
                <a href="/privacidad" className="text-[#0f6cbd] hover:underline">
                  {t.footer.privacy}
                </a>
                .
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
