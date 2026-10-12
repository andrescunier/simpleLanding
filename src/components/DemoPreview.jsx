import { useLang } from '../i18n'
import { demoContent } from '../demo/content'
import Portrait from './Portrait'
export default function DemoPreview({ scenarioId = 'stock', compact = false }) {
  const { lang } = useLang()
  const c = demoContent[lang]
  const s = c.scenarios.find(item => item.id === scenarioId) || c.scenarios[0]
  return <div className={`product-preview ${compact ? 'is-compact' : ''}`}>
    <div className="product-topline"><span className="product-wordmark">simple<span aria-hidden="true">●</span></span><span className="product-sample-label">{c.label}</span></div>
    <div className="product-conversation"><div className="product-question">{s.question}</div><div className="product-answer"><Portrait actor={{ id: scenarioId === 'booking' ? 'mateo' : 'andi', name: s.actor }} size={96} className="product-portrait" decorative eager={compact} /><div><strong>{s.actor}<span> / {s.role}</span></strong><p>{s.reply}</p><div className="product-source">↳ {s.source}</div></div></div></div>
    <div className="product-result"><div><span className="product-metric">{s.metric}</span><span className="product-metric-label">{s.metricLabel}</span></div><div className="product-approval"><span className="approval-icon" aria-hidden="true">↗</span><strong>{s.action}</strong><span>{c.state}</span></div></div>
    <p className="product-disclaimer">{c.disclaimer}</p>
  </div>
}