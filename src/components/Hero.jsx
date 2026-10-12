import { useLang } from '../i18n'
import { demoContent } from '../demo/content'
import { useDemo } from '../demo/DemoContext'
import Button from './ui/Button'
import DemoPreview from './DemoPreview'

export default function Hero() {
  const { lang } = useLang()
  const c = demoContent[lang]
  const { open } = useDemo()
  return <section className="hero-v2">
    <div className="hero-grid-v2 page-shell">
      <div className="hero-copy-v2">
        <p className="eyebrow-v2"><span className="status-dot" aria-hidden="true" />{c.hero.eyebrow}</p>
        <h1><span className="hero-repetitive">{c.hero.title}</span>{' '}<span className="hero-accent">{c.hero.accent}</span></h1>
        <p className="hero-body-v2">{c.hero.body}</p>
        <div className="hero-actions-v2"><Button variant="pill" onClick={() => open()} aria-haspopup="dialog">{c.open}</Button><a className="hero-secondary-v2" href="/contacto">{lang === 'es' ? 'Hablar con el equipo' : 'Talk to the team'}<span aria-hidden="true">↗</span></a></div>
        <p className="hero-note-v2">{c.hero.note}</p>
        <div className="hero-capabilities"><span>Multitenant</span><span>{lang === 'es' ? 'Multimoneda' : 'Multi-currency'}</span><span>{lang === 'es' ? 'Agentes + automatización' : 'Agents + automation'}</span><a href="#inteligencia">{lang === 'es' ? 'Análisis + sugerencias' : 'Analysis + suggestions'} ↓</a></div>
      </div>
      <div className="hero-product-v2"><div className="hero-product-caption"><span>{c.hero.caption}</span><span aria-hidden="true">↙</span></div><DemoPreview compact /><div className="hero-product-footer"><span className="control-symbols" aria-hidden="true">● ■ ▲</span>{c.hero.previewFooter}</div></div>
    </div>
  </section>
}