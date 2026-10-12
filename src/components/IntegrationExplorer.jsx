import { useState } from 'react'
import { useLang } from '../i18n'
import { useDemo } from '../demo/DemoContext'
import { integrations, integrationCategories } from '../integrations'
import Reveal from './ui/Reveal'
import ConnectionMotion from './ConnectionMotion'

export default function IntegrationExplorer() {
  const { lang } = useLang()
  const { selection, setSelection } = useDemo()
  const es = lang === 'es'
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)
  const selectedIds = integrations.filter(item => selection.integrationIds.includes(item.id)).map(item => item.id)
  const toggleIntegration = id => setSelection(current => ({
    ...current,
    integrationIds: current.integrationIds.includes(id)
      ? current.integrationIds.filter(selected => selected !== id)
      : [...current.integrationIds, id],
  }))
  const list = integrations.filter(item => (category === 'all' || item.category === category) && item.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  const featured = ['shopify', 'woocommerce', 'mercadolibre', 'tiendanube', 'tango', 'xubio', 'whatsapp', 'googlesheets', 'hubspot', 'stripe', 'mailchimp', 'odoo']
  const collapsed = category === 'all' && !query.trim() && !expanded
  const visible = collapsed ? featured.map(id => integrations.find(item => item.id === id)) : list
  const via = es ? { simple: 'Conexión Simple', n8n: 'Conector · a configurar', api: 'Vía API · a implementar' } : { simple: 'Simple connection', n8n: 'Connector · to configure', api: 'Via API · to implement' }
  return <section id="integraciones" className="integration-explorer section-v2"><div className="page-shell">
    <div className="ecosystem-heading"><div className="section-heading-v2"><p className="eyebrow-v2">{es ? 'Tu ecosistema, conectado' : 'Your ecosystem, connected'}</p><h2>{es ? 'Todo tu ecosistema. Una operación centralizada.' : 'Your entire ecosystem. One connected operation.'}</h2><p>{es ? 'De la venta al cobro, de la conversación al dato: conectá tus canales con tu ERP y CRM. Coordiná las herramientas que ya usás desde Simple, sin saltar de sistema en sistema.' : 'From sales to payments, from conversations to data: connect your channels with your ERP and CRM. Coordinate the tools you already use from Simple, without jumping between systems.'}</p></div><ConnectionMotion /></div>
    <div className="integration-controls"><div role="group" aria-label={es ? 'Categorías de integración' : 'Integration categories'}>{Object.entries(integrationCategories).map(([id, labels]) => <button key={id} aria-pressed={category === id} onClick={() => setCategory(id)}>{labels[es ? 0 : 1]}</button>)}</div><label><span className="sr-only">{es ? 'Buscar integración' : 'Search integrations'}</span><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={es ? 'Buscar herramienta…' : 'Find a tool…'} /></label></div>
    <p className="integration-count" role="status">{collapsed ? `${visible.length} / ${list.length}` : list.length} {es ? 'conexiones para explorar' : 'connections to explore'} <span className="integration-selected-count">· {selectedIds.length} {es ? 'herramientas seleccionadas' : 'tools selected'}</span></p>
    <ul className="integration-catalog" id="integration-results">{visible.map((item, index) => {
      const selected = selectedIds.includes(item.id)
      return <Reveal as="li" key={item.id} delay={(index % 4) * 65}>
        <div className={`integration-mark mark-${item.id} ${item.dark ? 'is-dark' : ''}`}>{item.logo || item.icon ? <img src={item.logo || `/brands/${item.id}.svg`} alt={item.name} width="52" height="40" loading="lazy" /> : <span className="api-mark" aria-hidden="true">{'{ }'}</span>}</div>
        <h3>{item.name}</h3><span className={`integration-via via-${item.via}`}>{via[item.via]}</span>
        <button type="button" className="integration-select" aria-pressed={selected} onClick={() => toggleIntegration(item.id)}>{selected ? (es ? 'Quitar' : 'Remove') : (es ? 'Seleccionar' : 'Select')} {item.name}</button>
      </Reveal>
    })}</ul>
    {category === 'all' && !query.trim() && <button className="integration-expand" aria-expanded={expanded} aria-controls="integration-results" onClick={() => setExpanded(!expanded)}>{expanded ? (es ? 'Mostrar selección' : 'Show selection') : (es ? `Ver las ${integrations.length} conexiones` : `View all ${integrations.length} connections`)} <span aria-hidden="true">{expanded ? '−' : '+'}</span></button>}
    {!list.length && <p className="integration-empty">{es ? '¿No está? Podemos evaluar su API o webhook.' : 'Not listed? We can assess its API or webhook.'} <a href="/contacto">{es ? 'Consultanos' : 'Talk to us'} →</a></p>}
    <div className="integration-footnote"><p>{es ? 'Las marcas muestran opciones de conexión, no servicios activos en tu cuenta. Cada integración requiere credenciales, permisos, configuración y pruebas; confirmamos su alcance antes de implementarla. Los planes de terceros pueden tener límites o costos.' : 'Brands show connection options, not services active in your account. Each integration requires credentials, permissions, setup and testing; scope is confirmed before implementation. Third-party plans may have limits or costs.'}</p><a href="/contacto">{es ? 'Diseñar mis conexiones' : 'Design my connections'} ↗</a></div>
  </div></section>
}