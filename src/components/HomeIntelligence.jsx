import { useState } from 'react'
import { useLang } from '../i18n'
import { useDemo } from '../demo/DemoContext'
import { decisionExamples } from '../decisionExamples'
import { businessModules } from '../businessModules'

export default function HomeIntelligence() {
  const { lang } = useLang()
  const { setSelection } = useDemo()
  const [selected, setSelected] = useState('channels')
  const es = lang === 'es'
  const example = decisionExamples.find(item => item.id === selected)
  const copy = example[lang]

  return <section className="intelligence-section section-v2" id="inteligencia" aria-labelledby="intelligence-title">
    <div className="page-shell">
      <div className="section-heading-v2 intelligence-heading">
        <p className="eyebrow-v2">{es ? 'IA aplicada a las decisiones' : 'AI applied to decisions'}</p>
        <h2 id="intelligence-title">{es ? 'No solo hacer tareas. Entender qué conviene hacer.' : 'Beyond doing tasks. Understand what to do next.'}</h2>
        <p>{es ? 'Conectá la operación con el análisis: comparar canales, detectar oportunidades, ordenar prioridades y preparar sugerencias con fundamento. Vos definís el objetivo y aprobás la acción.' : 'Connect operations with analysis: compare channels, identify opportunities, set priorities and prepare evidence-based suggestions. You define the goal and approve the action.'}</p>
      </div>
      <div className="decision-options" role="group" aria-label={es ? 'Preguntas de negocio' : 'Business questions'}>
        {decisionExamples.map((item, i) => <button key={item.id} aria-pressed={selected === item.id} aria-controls="decision-example" onClick={() => setSelected(item.id)}><span aria-hidden="true">0{i + 1}</span>{item[lang].label}</button>)}
      </div>
      <article className="decision-board" id="decision-example" aria-labelledby="decision-question">
        <div className="decision-board-header"><span>{es ? 'Del dato a la sugerencia' : 'From data to suggestion'}</span><span>{es ? 'Ejemplo ilustrativo · datos simulados · no IA en vivo' : 'Illustrative example · simulated data · no live AI'}</span></div>
        <div className="decision-intro" aria-live="polite"><h3 id="decision-question">{copy.question}</h3><p>{copy.context}</p></div>
        <div className="decision-layout">
          <div className="decision-evidence">
            <p className="decision-kicker">{es ? '01 / Comparar la información' : '01 / Compare the evidence'}</p>
            <table className="decision-table">
              <caption className="sr-only">{copy.question} — {es ? 'datos de ejemplo' : 'sample data'}</caption>
              <thead><tr>{copy.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
              <tbody>{copy.rows.map(row => <tr key={row[0]}>{row.map((cell, i) => i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i} data-label={copy.columns[i]}>{cell}</td>)}</tr>)}</tbody>
            </table>
            <p className="decision-unit">{copy.unit}</p>
          </div>
          <div className="decision-reasoning">
            <div><p className="decision-kicker">{es ? '02 / Interpretar' : '02 / Interpret'}</p><p>{copy.finding}</p></div>
            <div className="decision-suggestion"><p className="decision-kicker">{es ? '03 / Sugerir el próximo paso' : '03 / Suggest a next step'}</p><p>{copy.suggestion}</p></div>
            <div><p className="decision-kicker">{es ? '04 / Validar con tu equipo' : '04 / Validate with your team'}</p><p>{copy.review}</p></div>
          </div>
        </div>
        <div className="decision-footer"><p>{copy.scope}</p><a href="/contacto" onClick={() => setSelection(s => ({ ...s, moduleId: example.moduleId }))}>{es ? 'Diseñar este análisis para mi negocio' : 'Design this analysis for my business'} <span aria-hidden="true">↗</span></a></div>
      </article>
      <p className="decision-bridge">{es ? `La inteligencia necesita contexto: ventas y CRM, compras y stock, caja y cobranzas, créditos y préstamos, reservas, campañas y reportes. Abajo podés explorar los ${businessModules.length} módulos y su alcance.` : `Intelligence needs context: sales and CRM, purchasing and inventory, cash and collections, credit and loans, bookings, campaigns and reports. Explore all ${businessModules.length} modules and their scope below.`} <a href="#modulos">{es ? 'Ver el mapa completo' : 'See the full map'} ↓</a></p>
    </div>
  </section>
}