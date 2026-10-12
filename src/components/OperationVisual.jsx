import { useLang } from '../i18n'

const rows = {
  retail: [['Stock', '8', 'Disponibles', 'Available'], ['Pedidos', '3', 'Para revisar', 'To review']],
  alimentos: [['Stock', '24', 'Unidades', 'Units'], ['Cobranzas', '3', 'Pendientes', 'Pending']],
  hoteleria: [['Reservas', '2', 'Habitaciones', 'Rooms'], ['Check-in', '15:00', 'Coordinación', 'Coordination']],
  holding: [['Canales', '4', 'Unificados', 'Unified'], ['Reportes', '1', 'Vista general', 'Overview']],
  oficios: [['Países', '2', 'Argentina y Uruguay', 'Argentina and Uruguay'], ['Fronts', '2', 'Mismo cerebro', 'Same brain']],
  prestamos: [['Cuotas', '12', 'Medio de pago', 'Payment method'], ['Catálogo', '1', 'Con préstamo', 'With a loan']],
  obra: [['Materiales', '3', 'Arena, cemento, hierro', 'Sand, cement, steel'], ['País', 'UY', 'Entrega a obra', 'Job-site delivery']],
}
export default function OperationVisual({ kind = 'retail', compact = false }) {
  const { lang } = useLang()
  const es = lang === 'es'
  const labels = { Stock: 'Stock', Pedidos: 'Orders', Cobranzas: 'Collections', Reservas: 'Bookings', 'Check-in': 'Check-in', Canales: 'Channels', Reportes: 'Reports', Países: 'Countries', Fronts: 'Fronts', Cuotas: 'Installments', Catálogo: 'Catalog', Materiales: 'Materials', País: 'Country' }
  return <div className={`operation-visual operation-${kind} ${compact ? 'is-compact' : ''}`}>
    <div className="operation-toolbar"><span><i aria-hidden="true" /> SIMPLE / {es ? 'OPERACIÓN' : 'OPERATIONS'}</span><span>{es ? 'Ejemplo ilustrativo' : 'Illustrative example'}</span></div>
    <div className="operation-cells">{(rows[kind] || rows.retail).map(([title, value, spanish, english]) => <div key={title}><span>{es ? title : labels[title]}</span><strong>{value}</strong><small>{es ? spanish : english}</small></div>)}</div>
    <div className="operation-flow"><span>{es ? 'Dato de origen' : 'Source data'}</span><i aria-hidden="true">→</i><span>Simple</span><i aria-hidden="true">→</i><span>{es ? 'Tu decisión' : 'Your decision'}</span></div>
    {!compact && <p>{es ? 'Visualización de ejemplo. No representa resultados medidos ni datos de un cliente.' : 'Sample visualization. Not measured outcomes or customer data.'}</p>}
  </div>
}