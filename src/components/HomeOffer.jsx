import { useLang } from '../i18n'
import { demoContent } from '../demo/content'
export default function HomeOffer() {
  const { lang } = useLang()
  const c = demoContent[lang].offer
  return <section className="offer-v2 section-v2"><div className="page-shell offer-grid-v2"><div className="section-heading-v2"><p className="eyebrow-v2">{c.eyebrow}</p><h2>{c.title}</h2><p>{c.body}</p></div><div className="offer-price-v2"><strong>{c.price}</strong><span>{c.unit}</span><p>{c.note}</p><a className="text-link-v2" href="/precios">{c.cta} ↗</a></div></div></section>
}