import { useState } from 'react'
import { useLang } from '../i18n'
import { useDemo } from '../demo/DemoContext'
import { businessModules, moduleCategories, foldSearch } from '../businessModules'
import Reveal from './ui/Reveal'

function AreaIcon({ category }) {
  const paths = {
    sales: 'M4 7h16v13H4z M8 7V5a4 4 0 0 1 8 0v2 M9 12h6',
    operations: 'M3 8l9-5 9 5v11H3z M8 19v-7h8v7 M3 8h18',
    finance: 'M4 5h16v15H4z M4 10h16 M8 14h2 M14 14h2',
    services: 'M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M2 20v-3a6 6 0 0 1 12 0v3 M16 5a3 3 0 0 1 0 6 M17 14a5 5 0 0 1 5 5',
    growth: 'M4 15l16-9v12L4 13v-2 M8 15l2 6h3 M20 3v18',
    intelligence: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
  }
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={paths[category]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

export default function BusinessModuleExplorer() {
  const { lang } = useLang()
  const es = lang === 'es'
  const { setSelection } = useDemo()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('sales')
  const [replay, setReplay] = useState(0)
  const list = businessModules.filter(m => (category === 'all' || m.category === category) && foldSearch(`${m[lang].title} ${m[lang].body}`).includes(foldSearch(query.trim())))
  const module = list.find(m => m.id === selected) || list[0]
  const copy = module?.[lang]
  return <section className="module-section section-v2" id="modulos" aria-labelledby="modules-heading"><div className="page-shell">
    <div className="module-heading"><div className="section-heading-v2"><p className="eyebrow-v2">{es ? 'El mapa de tu operación' : 'Your operations map'}</p><h2 id="modules-heading">{es ? 'Toda tu operación, en un mismo lugar.' : 'Your entire operation, in one place.'}</h2><p>{es ? 'De la primera venta al análisis del negocio. Explorá cada área y descubrí cómo conectar el trabajo de tu equipo.' : 'From the first sale to business analysis. Explore each area and discover how to connect your team’s work.'}</p></div><div className="module-total"><strong>{businessModules.length}</strong><span>{es ? 'módulos' : 'modules'}</span><span>{es ? '6 áreas de negocio' : '6 business areas'}</span></div></div>
    <div className="module-console">
    <div className="module-console-bar"><span><span className="module-console-mark" aria-hidden="true">S</span>Simple <span className="module-console-divider" aria-hidden="true">/</span> {es ? 'Explorador de módulos' : 'Module explorer'}</span><span>{es ? 'Vista de producto · ilustrativa' : 'Product view · illustrative'}</span></div>
    <div className="module-controls"><div role="group" aria-label={es ? 'Áreas de negocio' : 'Business areas'}>{Object.entries(moduleCategories).map(([id, name]) => <button key={id} aria-pressed={category === id} onClick={() => setCategory(id)}>{name[es ? 0 : 1]}</button>)}</div></div>
    <div className="module-toolbar"><label><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.6" /><path d="m16 16 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg><span className="sr-only">{es ? 'Buscar módulo' : 'Search modules'}</span><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={es ? 'Buscar un módulo…' : 'Find a module…'} /></label><p className="module-count" role="status">{list.length} / {businessModules.length} {es ? 'módulos' : 'modules'}</p></div>
    <div className="module-workspace">
      <div className="module-directory"><p className="module-directory-hint">{es ? 'Elegí un módulo para explorar' : 'Choose a module to explore'} <span aria-hidden="true">↓</span></p><div className="module-list" role="group" aria-label={es ? 'Módulos de negocio' : 'Business modules'}>{Object.entries(moduleCategories).filter(([id]) => id !== 'all').map(([id, labels]) => {
        const entries = list.filter(m => m.category === id)
        return entries.length ? <div className="module-list-group" key={id}><h3><AreaIcon category={id} />{labels[es ? 0 : 1]}<span>{entries.length}</span></h3>{entries.map(m => <button key={m.id} aria-pressed={module?.id === m.id} aria-controls="module-detail" onClick={() => setSelected(m.id)}><span>{m[lang].title}</span><span aria-hidden="true">→</span></button>)}</div> : null
      })}</div></div>
      {module ? <article id="module-detail" className="module-detail" aria-labelledby="module-title">
        <div className="module-detail-top"><span className="module-area-icon"><AreaIcon category={module.category} /></span><span>{moduleCategories[module.category][es ? 0 : 1]}</span><span>{es ? 'API identificada' : 'API identified'}</span></div>
        <div key={module.id} className="module-detail-copy"><h3 id="module-title">{copy.title}</h3><p>{copy.body}</p></div>
        <p className="module-example-label">{es ? 'Recorrido ilustrativo · no ejecuta operaciones' : 'Illustrative workflow · no operations executed'}</p>
        <Reveal key={`${module.id}-${replay}`} fade={false} className="module-flow"><ol>{copy.steps.map((step, i) => <li key={i} style={{ '--step': i }}><span aria-hidden="true">0{i + 1}</span><strong>{step}</strong></li>)}</ol></Reveal>
        <button className="module-replay" onClick={() => setReplay(r => r + 1)}>{es ? 'Repetir recorrido' : 'Replay workflow'} <span aria-hidden="true">↻</span></button>
        <div className="module-scope"><strong>{module.capability ? (es ? 'Incluye capacidad de agente declarada' : 'Includes a declared agent capability') : (es ? 'Operación por API / interfaz' : 'API / interface operation')}</strong><p>{copy.limit}</p></div>
        <a className="module-contact" href="/contacto" onClick={() => setSelection(s => ({ ...s, moduleId: module.id }))}>{es ? 'Consultar este módulo' : 'Ask about this module'} <span aria-hidden="true">↗</span></a>
        <small>{es ? 'Llevás esta selección al formulario. Vos decidís si se adjunta al enviarlo.' : 'This selection carries to the form. You decide whether to attach it when sending.'}</small>
      </article> : <div className="module-empty"><h3>{es ? 'No encontramos ese módulo.' : 'No matching module.'}</h3><p>{es ? 'Probá con otro término o quitá los filtros para explorar todas las áreas.' : 'Try another term or clear the filters to explore all areas.'}</p><button onClick={() => { setQuery(''); setCategory('all') }}>{es ? 'Ver todos los módulos' : 'View all modules'}</button></div>}
    </div>
    </div>
    <p className="module-disclaimer">{es ? 'API identificada ≠ servicio activado. El alcance del agente puede ser menor que el del módulo. Validamos permisos, datos, configuración y pruebas antes de habilitar cada flujo. Los recorridos compuestos son ejemplos, no automatizaciones activas ni certificaciones de cumplimiento.' : 'API identified ≠ activated service. Agent scope may be narrower than module scope. Permissions, data, setup and testing are validated before enabling each workflow. Composed workflows are examples, not active automations or compliance certifications.'}</p>
  </div></section>
}