import { useState } from 'react'
import { useLang } from '../i18n'
import { demoContent } from '../demo/content'
import { businessModules } from '../businessModules'

export default function AutomationFlow({ scenarioId }) {
  const { lang } = useLang()
  const es = lang === 'es'
  const scenario = demoContent[lang].scenarios.find(item => item.id === scenarioId)
  const moduleExample = businessModules.find(item => ['loans', 'purchases'].includes(item.id) && item.id === scenarioId)?.[lang]
  const [replay, setReplay] = useState(0)
  const flows = es ? {
    operation: ['Venta · un pedido entra al sistema', 'Inventario · se valida la disponibilidad', 'Operaciones · factura y entrega según el proceso', 'Finanzas · se registra y aplica el cobro'],
    stock: ['Pedido del ecommerce', 'Stock + reservas + condiciones', 'Andi prepara la respuesta', 'Tu equipo valida el pedido'],
    collections: ['Vencimiento detectado', 'Cuenta + importe + moneda', 'Andi prepara el seguimiento', 'Tu equipo autoriza el envío'],
    booking: ['Consulta por un canal', 'Fechas + disponibilidad + tarifa', 'Mateo reúne las opciones', 'Confirmación según tus reglas'],
  } : {
    operation: ['Sales · an order enters the system', 'Inventory · availability is validated', 'Operations · invoice and delivery follow the process', 'Finance · payment is recorded and applied'],
    stock: ['Ecommerce order', 'Stock + reservations + terms', 'Andi prepares the response', 'Your team validates the order'],
    collections: ['Due date detected', 'Account + amount + currency', 'Andi prepares the follow-up', 'Your team authorizes sending'],
    booking: ['Inquiry from a channel', 'Dates + availability + rate', 'Mateo gathers the options', 'Confirmation under your rules'],
  }
  const steps = moduleExample?.steps || flows[scenarioId]
  const stages = moduleExample
    ? (es ? ['Registro', 'Proceso', 'Seguimiento', 'Revisión'] : ['Record', 'Process', 'Follow-up', 'Review'])
    : scenarioId === 'operation'
    ? (es ? ['Entrada', 'Disponibilidad', 'Cumplimiento', 'Registro'] : ['Intake', 'Availability', 'Fulfillment', 'Recording'])
    : (es ? ['Evento', 'Datos de origen', 'Agente', 'Control'] : ['Event', 'Source data', 'Agent', 'Control'])
  return <div className="automation-board"><div className="automation-top"><span>{es ? 'AUTOMATIZACIÓN CON AGENTES' : 'AGENT AUTOMATION'}</span><span>{es ? 'Ejemplo de flujo' : 'Example workflow'}</span></div>
    <ol className="automation-nodes" key={`${scenarioId}-${replay}`}>{steps.map((label,index) => <li key={label} style={{'--node-index':index}}><span className="automation-node-symbol" aria-hidden="true">{['↳', '▤', '✦', '✓'][index]}</span><div><small>{stages[index]}</small><strong>{label}</strong></div><span className="automation-node-index" aria-hidden="true">0{index+1}</span></li>)}</ol>
    {scenarioId === 'operation' && <p className="journey-summary">{es ? 'Después, reportes reúne los datos para revisar ventas, pendientes y resultado del período. El equipo define responsables y aprobaciones; el agente participa únicamente en las tareas habilitadas.' : 'Then reports bring the data together to review sales, pending items and period results. Your team defines owners and approvals; agents participate only in enabled tasks.'}</p>}
    <div className="automation-result product-answer"><span aria-hidden="true">↗</span><div><strong>{moduleExample ? (es ? 'Alcance del proceso' : 'Process scope') : (es ? 'Resultado del ejemplo' : 'Example result')}</strong><p>{moduleExample ? `${moduleExample.body} ${moduleExample.limit}` : scenario?.reply || (es ? 'Un recorrido de venta a cobro, con información para decidir. Se diseña y valida por cuenta: no es una cadena automática ya activada.' : 'A sales-to-cash journey with information for decisions. Designed and validated per account: not an already activated automatic chain.')}</p><small>{es ? 'No se ejecutó ninguna acción real.' : 'No real action was performed.'}</small></div></div>
    <button className="flow-replay" onClick={() => setReplay(value => value + 1)}>{es ? 'Repetir animación' : 'Replay animation'} <span aria-hidden="true">↻</span></button>
  </div>
}