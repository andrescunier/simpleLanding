import { useLang } from '../i18n'

export default function OperationsScale() {
  const { lang } = useLang()
  const es = lang === 'es'
  const points = es ? [
    ['Multitenant', 'Varias empresas. Un entorno de trabajo.', 'Cada cuenta conserva su configuración, sus conexiones y sus permisos. Tu equipo accede según sus membresías, sin tratar a todas las empresas como una sola.'],
    ['Multimoneda', 'Cada importe, con su moneda.', 'Operá con monedas y tipos de cambio por cuenta. Definimos qué vistas y conversiones necesita tu negocio, sin mezclar importes que no son comparables.'],
    ['Análisis de datos', 'Del dato disperso a la próxima decisión.', 'Cruzá pedidos, stock y cobranzas. Prepará reportes, detectá desvíos y convertí una alerta en una tarea para el agente o para tu equipo.'],
  ] : [
    ['Multi-tenant', 'Several businesses. One workspace.', 'Each account keeps its configuration, connections and permissions. Your team gets access through memberships, without treating every business as one.'],
    ['Multi-currency', 'Every amount, with its currency.', 'Work with currencies and exchange rates per account. Define the views and conversions your business needs, without mixing incomparable amounts.'],
    ['Data analysis', 'From scattered data to the next decision.', 'Bring orders, stock and receivables together. Prepare reports, flag deviations and turn an alert into a task for an agent or your team.'],
  ]
  return <section className="scale-section section-v2"><div className="page-shell scale-layout"><div className="scale-copy"><p className="eyebrow-v2">{es ? 'Más de una tienda. Más de un país.' : 'Beyond one store. Beyond one country.'}</p><h2>{es ? 'Tu negocio crece. La operación sigue conectada.' : 'Your business grows. Operations stay connected.'}</h2><div className="scale-features">{points.map(([tag,title,body],i) => <article key={tag}><span>0{i+1} / {tag}</span><h3>{title}</h3><p>{body}</p></article>)}</div></div><div className="scale-board">
    <div className="scale-board-top"><span>SIMPLE / {es ? 'VISTA POR CUENTA' : 'ACCOUNT VIEW'}</span><span>{es ? 'Ejemplo' : 'Example'}</span></div>
    <div className="tenant-row"><span className="tenant-icon">A</span><div><strong>{es ? 'Tienda Argentina' : 'Argentina store'}</strong><span>ARS · Ecommerce + ERP</span></div><small>{es ? 'Cuenta A' : 'Account A'}</small></div>
    <div className="tenant-row"><span className="tenant-icon">B</span><div><strong>{es ? 'Operación Uruguay' : 'Uruguay operation'}</strong><span>UYU / USD · B2B</span></div><small>{es ? 'Cuenta B' : 'Account B'}</small></div>
    <div className="tenant-row"><span className="tenant-icon">C</span><div><strong>{es ? 'Nueva unidad de negocio' : 'New business unit'}</strong><span>{es ? 'Moneda y reglas propias' : 'Own currency and rules'}</span></div><small>{es ? 'Cuenta C' : 'Account C'}</small></div>
    <div className="analysis-report"><div><span>{es ? 'REPORTE PREPARADO' : 'REPORT PREPARED'}</span><span aria-hidden="true">↗</span></div><h3>{es ? '¿Dónde necesita atención tu operación?' : 'Where does your operation need attention?'}</h3><ul><li>{es ? 'Stock crítico por tienda' : 'Low stock by store'}</li><li>{es ? 'Cobros pendientes, separados por moneda' : 'Pending payments, separated by currency'}</li><li>{es ? 'Pedidos y excepciones por canal' : 'Orders and exceptions by channel'}</li></ul><p>{es ? 'Visualización ilustrativa. No suma monedas ni muestra datos reales.' : 'Illustrative view. No mixed-currency totals or live data.'}</p></div>
  </div></div></section>
}