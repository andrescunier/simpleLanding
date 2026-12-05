import { useLang } from '../i18n'

export default function OperationsScale() {
  const { lang } = useLang()
  const es = lang === 'es'
  const accounts = es
    ? [
      ['A', 'Tienda Argentina', 'ARS · Ecommerce + ERP', 'Cuenta A'],
      ['B', 'Operación Uruguay', 'UYU / USD · B2B', 'Cuenta B'],
      ['C', 'Nueva unidad de negocio', 'Moneda y reglas propias', 'Cuenta C'],
    ]
    : [
      ['A', 'Argentina store', 'ARS · Ecommerce + ERP', 'Account A'],
      ['B', 'Uruguay operation', 'UYU / USD · B2B', 'Account B'],
      ['C', 'New business unit', 'Own currency and rules', 'Account C'],
    ]
  return (
    <section className="scale-section section-v2" aria-labelledby="scale-title">
      <div className="page-shell scale-layout">
        <div className="scale-copy">
          <h2 id="scale-title">{es ? 'Otra cuenta, otra moneda.' : 'Another account, another currency.'}</h2>
          <p className="scale-lead">{es ? 'Multitenant. Multimoneda. Cada negocio conserva su configuración, sus conexiones y sus importes.' : 'Multi-tenant. Multi-currency. Each business keeps its configuration, connections and amounts.'}</p>
        </div>
        <div className="scale-board">
          <div className="scale-board-top"><span>SIMPLE / {es ? 'VISTA POR CUENTA' : 'ACCOUNT VIEW'}</span><span>{es ? 'Ejemplo' : 'Example'}</span></div>
          {accounts.map(([mark, name, meta, label]) => (
            <div className="tenant-row" key={mark}>
              <span className="tenant-icon">{mark}</span>
              <div><strong>{name}</strong><span>{meta}</span></div>
              <small>{label}</small>
            </div>
          ))}
          <div className="analysis-report">
            <div><span>{es ? 'SIN MEZCLAR' : 'NOT MIXED'}</span></div>
            <h3>{es ? 'Lo que cada cuenta mira por separado.' : 'What each account sees on its own.'}</h3>
            <ul>
              <li>{es ? 'Stock crítico por tienda' : 'Low stock by store'}</li>
              <li>{es ? 'Cobros pendientes, por moneda' : 'Pending payments, by currency'}</li>
              <li>{es ? 'Pedidos por canal' : 'Orders by channel'}</li>
            </ul>
            <p>{es ? 'Vista ilustrativa. No suma monedas ni muestra datos reales.' : 'Illustrative view. No mixed-currency totals or live data.'}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
