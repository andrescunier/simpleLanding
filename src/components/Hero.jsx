import { useLang } from '../i18n'
import { demoContent } from '../demo/content'
import { useDemo } from '../demo/DemoContext'
import Button from './ui/Button'

const marginRows = {
  es: [
    ['Marketplace', '15.000', '20%'],
    ['Tienda online', '10.000', '40%'],
    ['Venta directa', '8.000', '35%'],
  ],
  en: [
    ['Marketplace', '15,000', '20%'],
    ['Online store', '10,000', '40%'],
    ['Direct sales', '8,000', '35%'],
  ],
}

export default function Hero() {
  const { lang } = useLang()
  const c = demoContent[lang]
  const { open } = useDemo()
  const es = lang === 'es'
  const rows = marginRows[es ? 'es' : 'en']
  return <section className="hero-v2">
    <div className="hero-grid-v2 page-shell">
      <div className="hero-copy-v2">
        <p className="eyebrow-v2"><span className="status-dot" aria-hidden="true" />{c.hero.eyebrow}</p>
        <h1><span className="hero-repetitive">{c.hero.title}</span>{' '}<span className="hero-accent">{c.hero.accent}</span></h1>
        <p className="hero-body-v2">{c.hero.body}</p>
        <div className="hero-actions-v2"><Button variant="pill" onClick={() => open()} aria-haspopup="dialog">{c.open}</Button><a className="hero-secondary-v2" href="/contacto">{es ? 'Hablar con el equipo' : 'Talk to the team'}<span aria-hidden="true">↗</span></a></div>
        <p className="hero-note-v2">{c.hero.note}</p>
        <div className="hero-capabilities"><a className="hero-path" href="#inteligencia">{es ? 'Mirá la cuenta completa' : 'See the full account'} <span aria-hidden="true">↓</span></a></div>
      </div>
      <div className="hero-product-v2">
        <div className="hero-product-caption"><span>{c.hero.caption}</span><span aria-hidden="true">↙</span></div>
        <div className="product-preview is-compact">
          <div className="product-topline"><span className="product-wordmark">simple<span aria-hidden="true">●</span></span><span className="product-sample-label">{es ? 'Ejemplo' : 'Example'}</span></div>
          <table className="margin-preview">
            <caption className="sr-only">{es ? 'Ejemplo de ventas y contribución por canal' : 'Sample sales and contribution by channel'}</caption>
            <thead><tr><th scope="col">{es ? 'Canal' : 'Channel'}</th><th scope="col">{es ? 'Ventas' : 'Sales'}</th><th scope="col">{es ? 'Contribución' : 'Contribution'}</th></tr></thead>
            <tbody>{rows.map(([channel, sales, margin]) => <tr key={channel} className={margin === '40%' ? 'is-lead' : undefined}><th scope="row">{channel}</th><td>{sales}</td><td>{margin}</td></tr>)}</tbody>
          </table>
          <p className="product-disclaimer">{es ? 'Ejemplo mensual en USD. Contribución = ventas − costos variables. No es utilidad neta.' : 'Monthly example in USD. Contribution = sales − variable costs. Not net profit.'}</p>
        </div>
        <div className="hero-product-footer"><span className="control-symbols" aria-hidden="true">● ■ ▲</span>{c.hero.previewFooter}</div>
      </div>
    </div>
  </section>
}
