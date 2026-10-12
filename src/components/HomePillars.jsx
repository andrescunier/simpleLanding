import { useLang } from '../i18n'
import { demoContent } from '../demo/content'
export default function HomePillars() {
  const { lang } = useLang()
  const c = demoContent[lang].trust
  return <section className="trust-v2 section-v2"><div className="page-shell"><div className="section-heading-v2"><p className="eyebrow-v2">{c.eyebrow}</p><h2>{c.title}</h2></div><div className="trust-grid-v2">{c.items.map(([number, title, body]) => <article key={number}><span className="trust-number">{number}</span><h3>{title}</h3><p>{body}</p></article>)}</div></div></section>
}