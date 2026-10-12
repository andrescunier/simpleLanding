import { useLang } from '../i18n'
import { demoContent } from '../demo/content'
import BrandIntegrations from './BrandIntegrations'
export default function HomeProof() {
  const { lang } = useLang()
  const c = demoContent[lang]
  return <section className="integrations-v3" aria-label={c.integrations}><div className="page-shell"><p className="integrations-heading">{c.integrations}</p><BrandIntegrations /><span className="sr-only">{c.integrationNote}</span></div></section>
}