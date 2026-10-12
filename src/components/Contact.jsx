import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'
import { useDemo } from '../demo/DemoContext'
import { demoContent } from '../demo/content'
import { trackDemo } from '../demo/events'
import { isContactAccepted } from '../demo/contact'
import { businessModules } from '../businessModules'
import { integrations } from '../integrations'
import SectionHeader from './ui/SectionHeader'
import Button from './ui/Button'
import Reveal from './ui/Reveal'

export default function Contact() {
  const { t, lang } = useLang()
  const c = demoContent[lang]
  const { context, setContext, selection, setSelection } = useDemo()
  const demoScenario = c.scenarios.find(s => s.id === context?.scenarioId)
  const es = lang === 'es'
  const selectedModule = businessModules.find(module => module.id === selection?.moduleId)
  const selectedIntegrations = integrations.filter(item => Array.isArray(selection?.integrationIds) && selection.integrationIds.includes(item.id))
  const selectedPlan = Number.isInteger(selection?.planIndex) && selection.planIndex >= 0 && selection.planIndex < t.pricing.tiers.length
    ? t.pricing.tiers[selection.planIndex] : null
  // Only catalog labels may enter the summary or the optional contact text.
  const selectionLabels = [
    ...(selectedModule ? [`${es ? 'Módulo' : 'Module'}: ${selectedModule[lang].title}`] : []),
    ...(selectedIntegrations.length ? [`${es ? 'Herramientas' : 'Tools'}: ${selectedIntegrations.map(item => item.name).join(', ')}`] : []),
    ...(selectedPlan ? [`Plan: ${selectedPlan.tag}`] : []),
  ]
  // Bind consent to the exact selection/language, never a future selection.
  const [selectionConsent, setSelectionConsent] = useState(null)
  const includeSelection = Boolean(selectionConsent?.selection === selection && selectionConsent?.lang === lang)
  const [form, setForm] = useState({ name: '', email: '', company: '', challenge: '' })
  const [success, setSuccess] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const activeRequest = useRef(null)
  const successRef = useRef(null)
  useEffect(() => () => activeRequest.current?.abort(), [])
  useEffect(() => { if (success) successRef.current?.focus() }, [success])
  useEffect(() => { setSelectionConsent(null) }, [selection, lang])

  const clearSelection = () => {
    setSelectionConsent(null)
    setSelection({ moduleId: null, integrationIds: [], planIndex: null })
  }

  const update = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    if (activeRequest.current) return
    if (!form.name.trim() || !form.email.trim()) { setError('error'); return }
    const controller = new AbortController()
    activeRequest.current = controller
    setPending(true)
    setError('')
    let timedOut = false
    const timeout = setTimeout(() => { timedOut = true; controller.abort() }, 15000)
    const text = [
      'Nueva consulta desde simple.cumar.com.ar',
      `Nombre: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Empresa: ${form.company.trim() || '-'}`,
      `Desafío: ${form.challenge}`,
      ...(demoScenario ? [`Demo elegida: ${demoScenario.label}`, `Sistema indicado: ${c.systems[context.system] || '-'}`] : []),
      ...(includeSelection ? selectionLabels : []),
    ].join('\n')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ number: '5491170303709', text }),
        signal: controller.signal,
      })
      if (!(await isContactAccepted(response))) throw new Error('Contact not acknowledged')
      setSuccess(true)
      setContext(null)
      clearSelection()
      trackDemo('contact_accepted')
    } catch (err) {
      if (!controller.signal.aborted || timedOut) {
        setError(timedOut ? 'timeout' : 'error')
        trackDemo('contact_error')
      }
    } finally {
      clearTimeout(timeout)
      activeRequest.current = null
      if (!controller.signal.aborted || timedOut) setPending(false)
    }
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
          <h1 className="sr-only">{t.contact.h2}</h1>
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

        <div className="rounded-[1.4rem] border border-white/10 bg-white p-6 text-[var(--ink)] sm:p-9 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]">
          {success ? (
            <div role="status" tabIndex={-1} ref={successRef} className="text-base text-[#10131a] font-medium leading-relaxed">
              <p>{c.contactSuccess}</p><a href="/" className="inline-block mt-5 underline text-[#0a7350]">{lang === 'es' ? 'Volver al inicio' : 'Back to home'}</a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-4" aria-busy={pending}>
              {demoScenario && <div className="contact-context"><strong>{c.contextLabel}</strong><p>{demoScenario.label} · {c.systems[context.system] || '—'}</p><button type="button" disabled={pending} onClick={() => setContext(null)}>{c.contextRemove}</button></div>}
              <fieldset disabled={pending} className="grid gap-4 border-0 m-0 p-0 min-w-0">
              <legend className="sr-only">{t.contact.h2}</legend>
              {selectionLabels.length > 0 && <div className="contact-selection" role="group" aria-labelledby="contact-selection-title">
                <strong id="contact-selection-title">{es ? 'Tu selección (opcional)' : 'Your selection (optional)'}</strong>
                <ul>{selectionLabels.map(label => <li key={label}>{label}</li>)}</ul>
                <p id="contact-selection-help">{es ? 'Seleccionar no envía datos. Solo incluiremos esta selección en tu solicitud si lo autorizás aquí.' : 'Selecting does not send data. We will only include this selection in your request if you allow it here.'}</p>
                <label className="selection-consent">
                  <input type="checkbox" checked={includeSelection} aria-describedby="contact-selection-help" onChange={event => {
                    setSelectionConsent(event.target.checked ? { selection, lang } : null)
                  }} />
                  <span>{es ? 'Incluir mi selección en esta consulta' : 'Include my selection in this inquiry'}</span>
                </label>
                <button type="button" className="selection-remove" onClick={clearSelection}>{es ? 'Quitar selección' : 'Remove selection'}</button>
              </div>}
              <label className={labelCls}>
                {t.contact.nameLabel}
                <input required name="name" autoComplete="name" maxLength={120} type="text" placeholder={t.contact.namePlaceholder} value={form.name} onChange={update('name')} className={inputCls} />
              </label>
              <label className={labelCls}>
                {t.contact.emailLabel}
                <input required name="email" autoComplete="email" maxLength={254} type="email" placeholder={t.contact.emailPlaceholder} value={form.email} onChange={update('email')} className={inputCls} />
              </label>
              <label className={labelCls}>
                {t.contact.companyLabel}
                <input name="company" autoComplete="organization" maxLength={160} type="text" placeholder={t.contact.companyPlaceholder} value={form.company} onChange={update('company')} className={inputCls} />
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
              <Button type="submit" disabled={pending} variant="pill" className="w-full mt-1 !h-12 disabled:opacity-60 disabled:cursor-wait">{pending ? c.sending : t.contact.submit}</Button>
              </fieldset>
              {error && <p role="alert" className="m-0 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error === 'timeout' ? c.contactTimeout : c.contactError}</p>}
              <p className="text-xs text-[#6f7680] m-0">
                {t.contact.smallPrint}{' '}
                <a href="/privacidad" className="text-[#0a7350] underline underline-offset-2">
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
