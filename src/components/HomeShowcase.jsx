import { useState } from 'react'
import { useLang } from '../i18n'
import { demoContent } from '../demo/content'
import { useDemo } from '../demo/DemoContext'
import Button from './ui/Button'
import AutomationFlow from './AutomationFlow'
import { businessModules } from '../businessModules'
export default function HomeShowcase() {
  const { lang } = useLang()
  const c = demoContent[lang]
  const [selected, setSelected] = useState('operation')
  const { open, setSelection } = useDemo()
  const moduleExamples = businessModules.filter(item => ['loans', 'purchases'].includes(item.id))
  const selectedModule = moduleExamples.find(item => item.id === selected)
  return <section className="showcase-v2 section-v2" id="como-funciona"><div className="page-shell">
    <div className="section-heading-v2"><p className="eyebrow-v2">{c.showcase.eyebrow}</p><h2>{c.showcase.title}</h2><p>{c.showcase.body}</p></div>
    <div className="scenario-switch" role="group" aria-label={c.showcase.select}><button aria-pressed={selected === 'operation'} onClick={() => setSelected('operation')}><span>↗</span>{lang === 'es' ? 'Ventas y operación' : 'Sales and operations'}</button>{c.scenarios.map(item => <button key={item.id} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}><span>{item.number}</span>{item.label}</button>)}{moduleExamples.map((item, index) => <button key={item.id} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}><span>0{index + 4}</span>{item[lang].title}</button>)}</div>
    <div className="showcase-single"><div aria-live="polite" aria-atomic="true"><AutomationFlow scenarioId={selected} /></div><div className="showcase-demo-action">{selectedModule ? <Button href="/contacto" variant="primary" onClick={() => setSelection(s => ({ ...s, moduleId: selectedModule.id }))}>{lang === 'es' ? 'Consultar este proceso' : 'Ask about this process'} <span aria-hidden="true">↗</span></Button> : selected === 'operation' ? <Button href="#modulos" variant="primary">{lang === 'es' ? 'Explorar todos los módulos' : 'Explore all modules'} <span aria-hidden="true">↓</span></Button> : <Button variant="primary" onClick={() => open(selected)} aria-haspopup="dialog">{c.showcase.try}<span aria-hidden="true"> ↗</span></Button>}</div></div>
  </div></section>
}