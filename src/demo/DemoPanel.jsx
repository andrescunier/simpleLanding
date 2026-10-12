import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'
import { useDemo } from './DemoContext'
import { demoContent } from './content'
import { trackDemo } from './events'

export default function DemoPanel({ opened, close, seed }) {
  const { lang } = useLang()
  const c = demoContent[lang]
  const { setContext } = useDemo()
  const dialog = useRef(null)
  const scroll = useRef(null)
  const [scenarioId, setScenarioId] = useState(null)
  const [step, setStep] = useState(0)
  const [system, setSystem] = useState(null)
  const [consent, setConsent] = useState(false)
  const scenario = c.scenarios.find(s => s.id === scenarioId)
  const reset = () => { setScenarioId(null); setStep(0); setSystem(null); setConsent(false) }
  const choose = id => { setScenarioId(id); setStep(1); setSystem(null); setConsent(false) }
  useEffect(() => { if (seed) choose(seed.id) }, [seed])
  useEffect(() => {
    const el = dialog.current
    if (!opened) { if (el.open) el.close(); return }
    el.showModal()
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = oldOverflow; if (el.open) el.close() }
  }, [opened])
  useEffect(() => {
    if (opened && scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight
  }, [opened, step, system, scenarioId])
  const advance = () => { setStep(2); trackDemo('demo_scenario_complete', scenarioId) }
  const contact = () => {
    setContext(consent && scenario ? { scenarioId, system } : null)
    trackDemo('human_contact_requested', scenarioId)
    close()
  }
  return <dialog ref={dialog} className="demo-panel" aria-labelledby="demo-title" aria-describedby="demo-disclaimer" onCancel={e => { e.preventDefault(); close() }}>
    <div className="demo-panel-shell">
      <header className="demo-panel-header"><div><span className="eyebrow-v2">SIMPLE / {c.label}</span><h2 id="demo-title">{c.title}</h2></div><button className="demo-icon-button" onClick={close} aria-label={c.close} autoFocus>×</button></header>
      <p className="demo-disclaimer" id="demo-disclaimer">{c.disclaimer}</p>
      <div className="demo-panel-scroll" ref={scroll}>
        <p className="demo-intro">{c.intro}</p>
        <div role="log" aria-label={c.log} aria-live="polite" aria-relevant="additions text" className="demo-log">
          <div className="demo-message"><small>{c.assistant}</small><p>{c.question}</p></div>
          {scenario && <><div className="demo-message is-user"><small>{c.you}</small><p>{scenario.question}</p></div><div className="demo-message"><small>{scenario.actor} · {c.label}</small><p>{scenario.reply}</p><span className="demo-source">↳ {scenario.source}</span></div></>}
          {scenario && step >= 2 && <><div className="demo-message is-user"><small>{c.you}</small><p>{scenario.action}</p></div><div className="demo-message"><small>{c.assistant}</small><p>{scenario.result}</p><p>{c.systemQuestion}</p></div></>}
          {system !== null && <><div className="demo-message is-user"><small>{c.you}</small><p>{c.systems[system]}</p></div><div className="demo-message"><small>{c.assistant}</small><p>{c.systemReply}</p><p>{c.finish}</p></div></>}
        </div>
        <div className="demo-choices" aria-label={c.label}>
          {!scenario && c.scenarios.map(s => <button key={s.id} onClick={() => choose(s.id)}>{s.label}<span aria-hidden="true">↗</span></button>)}
          {scenario && step === 1 && <button onClick={advance}>{c.next}<span aria-hidden="true">→</span></button>}
          {scenario && step >= 2 && system === null && c.systems.map((name, i) => <button key={name} onClick={() => setSystem(i)}>{name}<span aria-hidden="true">→</span></button>)}
        </div>
        {scenario && system !== null && <label className="demo-consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />{c.consent}</label>}
        {scenario && <button className="demo-reset" onClick={reset}>{c.reset}</button>}
      </div>
      <footer className="demo-panel-footer"><a href="/contacto" className="demo-contact" onClick={contact}>{c.contact}<span aria-hidden="true">↗</span></a><p>{c.privacy} <a href="/privacidad" onClick={close}>{lang === 'es' ? 'Privacidad' : 'Privacy'}</a></p></footer>
    </div>
  </dialog>
}