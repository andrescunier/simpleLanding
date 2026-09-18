import { useState } from 'react'
import { useLang } from '../i18n'
import SectionHeader from './ui/SectionHeader'
import Button from './ui/Button'
import Reveal from './ui/Reveal'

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

  const inputCls = 'h-12 px-4 w-full rounded-xl border border-black/[0.1] bg-white text-[#10131a] text-sm placeholder:text-[#6f7680] focus:outline-none focus:border-[#0a7350] focus:ring-4 focus:ring-[#0a7350]/10 transition-shadow'
  const labelCls = 'grid gap-1.5 text-sm font-semibold text-[#2b3038]'

  return (
    <section id="contacto" className="relative overflow-hidden bg-[var(--ink)] text-white pt-14 pb-20 md:pt-20 md:pb-28">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(rgba(244,245,240,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(244,245,240,0.05) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 70% 70% at 20% 20%, black, transparent)',
        }}
      />
      <div
        className="pointer-events-none absolute -left-24 top-1/3 h-[420px] w-[420px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(30,201,138,0.16), transparent 65%)' }}
        aria-hidden="true"
      />
      <div className="relative z-[1] max-w-[1180px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] gap-10 lg:gap-20 items-start min-w-0">
        <Reveal stagger={80} fade={false} className="min-w-0">
          <SectionHeader
            dark
            eyebrow={t.contact.eyebrow}
            title={t.contact.h2}
            para={t.contact.para}
            className="mb-8"
          />
          <ul className="grid gap-2.5 m-0 p-0 list-none">
            {t.contact.trust.map((item) => (
              <li key={item} className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-3.5">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--voltage)] text-[#10131a]" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                    <path d="M3 7.5l2.5 2.5L11 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <p className="text-[0.95rem] text-white/85 m-0 leading-snug font-medium">{item}</p>
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="order-first rounded-[1.4rem] border border-white/10 bg-white p-6 text-[var(--ink)] sm:p-9 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] lg:order-none">
          {success ? (
            <p className="text-base text-[#10131a] font-medium leading-relaxed m-0">{success}</p>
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
              <p className="text-xs text-[#6f7680] m-0">
                {t.contact.smallPrint}{' '}
                <a href="/privacidad" className="text-[#0a7350] hover:underline">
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
