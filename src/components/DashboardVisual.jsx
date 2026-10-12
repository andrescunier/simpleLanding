import { useLang } from '../i18n'

export default function DashboardVisual() {
  const { lang } = useLang()
  const es = lang === 'es'
  const tasks = es ? [['Stock bajo', 'Revisar reposición', 'Stock'], ['Factura vencida', 'Preparar seguimiento', 'Cobranzas'], ['Nuevo pedido', 'Validar condiciones', 'Ventas']] : [['Low stock', 'Review replenishment', 'Stock'], ['Overdue invoice', 'Prepare follow-up', 'Collections'], ['New order', 'Review terms', 'Sales']]
  return <div className="dashboard-visual">
    <div className="dashboard-side" aria-hidden="true"><strong>s<span>●</span></strong>{['◫', '▥', '☷', '◇'].map((x,i) => <span className={i === 0 ? 'selected' : ''} key={x}>{x}</span>)}</div>
    <div className="dashboard-content">
      <div className="dashboard-heading"><div><span>SIMPLEDASH</span><h3>{es ? 'Tu operación, en perspectiva.' : 'Your operation, in perspective.'}</h3></div><span className="illustration-label">{es ? 'Vista ilustrativa' : 'Illustrative view'}</span></div>
      <div className="dashboard-metrics">{(es ? [['08', 'Stock disponible'], ['03', 'Cobros a revisar'], ['12', 'Pedidos en curso']] : [['08', 'Available stock'], ['03', 'Payments to review'], ['12', 'Orders in progress']]).map(([n,label]) => <div key={label}><span>{label}</span><strong>{n}</strong><small>{es ? 'Datos de ejemplo' : 'Sample data'}</small></div>)}</div>
      <div className="dashboard-bottom"><div className="activity-chart"><h4>{es ? 'Actividad de la operación' : 'Operational activity'}</h4><div className="chart-bars" aria-hidden="true">{[30,48,37,63,49,76,65,87,71,94,80,99].map((h,i) => <span key={i} style={{height:`${h}%`}} />)}</div><p>{es ? 'Representación ilustrativa · no es una serie real' : 'Illustrative representation · not a real data series'}</p></div><div className="dashboard-tasks"><h4>{es ? 'Lo que necesita tu atención' : 'What needs your attention'}</h4>{tasks.map(([title,action,tag],i) => <div key={title}><span className={`task-dot task-${i}`} aria-hidden="true" /><div><strong>{title}</strong><span>{action}</span></div><small>{tag}</small></div>)}</div></div>
    </div>
  </div>
}